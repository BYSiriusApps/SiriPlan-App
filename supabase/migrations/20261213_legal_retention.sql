-- ============================================================
-- 20261213 — Yasal saklama yükümlülükleri (TR)
-- ============================================================
-- 1) access_logs: 5651 s. Kanun / Yer Sağlayıcı Yönetmeliği — trafik bilgisi
--    (kim, ne zaman, hangi IP'den giriş yaptı). Supabase/Vercel logları 1-7 gün
--    tutulduğu için kendi tablomuzda 2 yıl saklanır, sonra otomatik silinir.
-- 2) legal_records: mesafeli satış onay kayıtlarının (Mesafeli Sözleşmeler
--    Yönetmeliği — 3 yıl) audit_logs'tan bağımsız, silinmeyen kopyası.
--    audit_logs.org_id ON DELETE CASCADE olduğu için bir org satırı silinirse
--    ispat da giderdi; bu tabloda FK yok.
-- 3) audit_logs.user_id FK'si ON DELETE SET NULL yapılır: hesap silmede
--    auth kullanıcısı silinebilsin, denetim izi kaybolmasın.
-- 4) purge_legal_retention(): süresi dolan kayıtları siler (günlük cron).
--
-- GÜVENLİK: iki tablo da yalnızca service role ile yazılır/okunur. RLS açık,
-- hiç policy yok → anon/authenticated hiçbir satırı göremez (kiracılar arası
-- sızıntı yok). İdempotent: tekrar çalıştırılabilir.
-- ============================================================

-- ─── 1) access_logs ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS access_logs (
  id          BIGSERIAL PRIMARY KEY,
  -- FK bilerek yok: kullanıcı/işletme silinse de yasal süre boyunca kayıt kalır.
  user_id     UUID,
  org_id      UUID,
  event       TEXT NOT NULL CHECK (event IN ('login', 'signup', 'staff_signup')),
  ip_address  INET,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_access_logs_created ON access_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_access_logs_user ON access_logs(user_id, created_at DESC);

ALTER TABLE access_logs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON access_logs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE access_logs_id_seq FROM PUBLIC, anon, authenticated;

-- ─── 2) legal_records ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS legal_records (
  id            BIGSERIAL PRIMARY KEY,
  source_id     UUID UNIQUE,          -- audit_logs.id (çift kopyayı önler)
  org_id        UUID,                 -- FK yok (bkz. üst not)
  kind          TEXT NOT NULL,        -- örn. 'consent.distance_sales'
  data          JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  retain_until  TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_legal_records_retain ON legal_records(retain_until);
CREATE INDEX IF NOT EXISTS idx_legal_records_org ON legal_records(org_id);

ALTER TABLE legal_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON legal_records FROM PUBLIC, anon, authenticated;
REVOKE ALL ON SEQUENCE legal_records_id_seq FROM PUBLIC, anon, authenticated;

-- audit_logs'a 'consent.*' eylemi yazıldığında kopyasını legal_records'a al.
-- Uygulama koduna dokunmadan tüm onay yollarını (abonelik, ek paket, SMS/WA paketi) kapsar.
CREATE OR REPLACE FUNCTION copy_consent_to_legal_records()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.action LIKE 'consent.%' THEN
    INSERT INTO legal_records (source_id, org_id, kind, data, created_at, retain_until)
    VALUES (NEW.id, NEW.org_id, NEW.action, NEW.new_data,
            COALESCE(NEW.created_at, now()),
            COALESCE(NEW.created_at, now()) + INTERVAL '3 years')
    ON CONFLICT (source_id) DO NOTHING;
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Kopya yazılamazsa asıl kayıt (ve ödeme akışı) yine de devam etsin.
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION copy_consent_to_legal_records() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_audit_consent_copy ON audit_logs;
CREATE TRIGGER trg_audit_consent_copy
  AFTER INSERT ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION copy_consent_to_legal_records();

-- Geçmiş onayları geriye dönük kopyala.
INSERT INTO legal_records (source_id, org_id, kind, data, created_at, retain_until)
SELECT id, org_id, action, new_data, COALESCE(created_at, now()),
       COALESCE(created_at, now()) + INTERVAL '3 years'
  FROM audit_logs
 WHERE action LIKE 'consent.%'
ON CONFLICT (source_id) DO NOTHING;

-- ─── 3) audit_logs.user_id → ON DELETE SET NULL ──────────────
DO $$
DECLARE
  v_name TEXT;
BEGIN
  SELECT con.conname INTO v_name
    FROM pg_constraint con
    JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = ANY (con.conkey)
   WHERE con.conrelid = 'public.audit_logs'::regclass
     AND con.contype = 'f'
     AND att.attname = 'user_id'
   LIMIT 1;
  IF v_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE audit_logs DROP CONSTRAINT %I', v_name);
  END IF;
  ALTER TABLE audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
END $$;

-- ─── 4) Süresi dolanları silme ───────────────────────────────
-- access_logs: 2 yıl (yönetmelik: en az 1, en fazla 2 yıl).
-- legal_records: retain_until geçmişse.
CREATE OR REPLACE FUNCTION purge_legal_retention()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_access INT;
  v_legal  INT;
BEGIN
  DELETE FROM access_logs WHERE created_at < now() - INTERVAL '2 years';
  GET DIAGNOSTICS v_access = ROW_COUNT;
  DELETE FROM legal_records WHERE retain_until < now();
  GET DIAGNOSTICS v_legal = ROW_COUNT;
  RETURN jsonb_build_object('access_logs', v_access, 'legal_records', v_legal);
END;
$$;
REVOKE ALL ON FUNCTION purge_legal_retention() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION purge_legal_retention() TO service_role;
