import { createAdminClient } from "@/lib/supabase/server";
import { clientIp } from "@/lib/rate-limit";
import type { NextRequest } from "next/server";

/**
 * 5651 s. Kanun / Yer Sağlayıcı Yönetmeliği — trafik bilgisi kaydı.
 * Başarılı giriş ve kayıtlarda kim, ne zaman, hangi IP'den bilgisini
 * `access_logs` tablosuna yazar (2 yıl saklanır, sonra purge_legal_retention siler).
 *
 * Tablo yalnızca service role'e açık (RLS açık, policy yok) — kiracılar
 * birbirinin kaydını göremez. Hata olursa giriş/kayıt akışı BLOKLANMAZ;
 * migration henüz uygulanmadıysa da sessizce geçer.
 */
export async function logAccess(params: {
  req: NextRequest;
  event: "login" | "signup" | "staff_signup";
  userId?: string | null;
  orgId?: string | null;
}): Promise<void> {
  try {
    const admin = await createAdminClient();
    await admin.from("access_logs").insert({
      user_id: params.userId ?? null,
      org_id: params.orgId ?? null,
      event: params.event,
      ip_address: normalizeIp(clientIp(params.req)),
      user_agent: params.req.headers.get("user-agent")?.slice(0, 300) ?? null,
    });
  } catch {
    console.error(`[access-log] '${params.event}' kaydedilemedi`);
  }
}

/** INET kolonuna yazılamayacak değerleri (örn. "unknown") null'a çevirir. */
function normalizeIp(ip: string): string | null {
  if (!ip || ip === "unknown") return null;
  return /^[0-9a-fA-F:.]+$/.test(ip) ? ip : null;
}
