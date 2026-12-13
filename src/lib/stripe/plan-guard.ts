import { createAdminClient } from "@/lib/supabase/server";
import { PLAN_USAGE_LIMITS } from "@/lib/entitlements";
import { PLANS, type PlanKey } from "./config";

/** Tek aktif personelli planlar (Mini / Mini Lite). */
export function isSingleStaffPlan(plan: string | null | undefined): plan is "mini" | "lite" {
  return plan === "mini" || plan === "lite";
}

/**
 * Plan geçişinde aktif personel sınırı uygulanan planlar: Mini / Mini Lite (1) ve Starter (8).
 * Pro / Business / deneme için null — bu planlarda mevcut davranış aynen korunur.
 */
export function staffLimitForPlan(plan: string | null | undefined): number | null {
  if (isSingleStaffPlan(plan)) return PLAN_USAGE_LIMITS[plan].staff;
  if (plan === "starter") return PLANS.starter.max_staff;
  return null;
}

/**
 * Mini / Mini Lite (1) ve Starter (8) planlarının aktif personel sınırı vardır. İşletme denemede/Pro'da
 * sınırdan fazla aktif personel eklemişse, bu plana geçerken fazla personel SİLİNMEZ — pasife alınır
 * (bkz. enforceActiveStaffLimit). Bu fonksiyon yalnızca "geçişte personel pasife alınacak mı?"
 * sorusunu yanıtlar; kullanıcıdan açık onay istemek için kullanılır (hata vermek için DEĞİL).
 * Diğer planlarda her zaman null (mevcut satın alma/plan değiştirme davranışı aynen korunur).
 *
 * @returns Planın sınırını aşan aktif personel sayısı (toplam aktif); aşım yoksa null.
 */
export async function activeStaffBlockingPlan(
  orgId: string,
  plan: PlanKey,
  currentPlan?: string | null,
): Promise<number | null> {
  const limit = staffLimitForPlan(plan);
  if (limit === null) return null;
  // Starter'da kalırken (ör. faturalama aralığı değişimi) personel pasife alınmaz (bkz. apply-plan.ts).
  if (plan === "starter" && currentPlan === "starter") return null;
  const admin = await createAdminClient();
  const { count } = await admin
    .from("staff")
    .select("id", { count: "exact", head: true })
    .eq("org_id", orgId)
    .eq("is_active", true);
  return (count ?? 0) > limit ? (count ?? 0) : null;
}

export function staffBlockingMessage(activeCount: number, plan: PlanKey): string {
  const limit = staffLimitForPlan(plan) ?? 1;
  return `Bu plan en fazla ${limit} aktif personel içindir; şu an ${activeCount} aktif personeliniz var. Devam ederseniz işletme sahibinin personel kaydı ve en eski kayıtlar (toplam ${limit}) aktif kalır, diğer personel pasife alınır (silinmez; planı yükselttiğinizde yeniden etkinleştirebilirsiniz). Devam etmek için bunu onaylamanız gerekir.`;
}

/**
 * Mini / Mini Lite / Starter'a geçişte sınırı aşan aktif personeli PASİFE alır (silmez: randevu, prim ve geçmiş
 * kayıtları yerinde kalır; plan yükselince yeniden etkinleştirilebilir). Aktif kalan kayıt:
 *   1) işletme sahibinin bağlı olduğu personel kaydı (org_members.role='owner' → staff_id),
 *   2) yoksa en eski aktif personel.
 * Yalnızca verilen org'a dokunur (her sorguda org_id kapsamı), idempotenttir ve asla fırlatmaz —
 * webhook / plan değişikliği akışını bozmamalı.
 *
 * @returns Pasife alınan personel id'leri.
 */
export async function enforceActiveStaffLimit(orgId: string, limit: number): Promise<string[]> {
  try {
    const admin = await createAdminClient();
    const { data: active } = await admin
      .from("staff")
      .select("id, created_at")
      .eq("org_id", orgId)
      .eq("is_active", true)
      .order("created_at", { ascending: true });
    const rows = (active ?? []) as { id: string; created_at: string | null }[];
    if (limit < 1 || rows.length <= limit) return [];

    const { data: owner } = await admin
      .from("org_members")
      .select("staff_id")
      .eq("org_id", orgId)
      .eq("role", "owner")
      .not("staff_id", "is", null)
      .limit(1)
      .maybeSingle();
    const ownerStaffId = (owner as { staff_id?: string | null } | null)?.staff_id ?? null;
    const keepIds = new Set<string>();
    if (ownerStaffId && rows.some((r) => r.id === ownerStaffId)) keepIds.add(ownerStaffId);
    for (const r of rows) {
      if (keepIds.size >= limit) break;
      keepIds.add(r.id); // created_at artan sıralı: en eski kayıtlar kalır
    }
    const toDeactivate = rows.filter((r) => !keepIds.has(r.id)).map((r) => r.id);
    if (!toDeactivate.length) return [];

    const { error } = await admin
      .from("staff")
      .update({ is_active: false })
      .eq("org_id", orgId)
      .in("id", toDeactivate);
    if (error) {
      console.error("[plan-guard] fazla personel pasife alınamadı:", error.message);
      return [];
    }
    await admin.from("audit_logs").insert({
      org_id: orgId,
      action: "staff.deactivated_by_plan_change",
      table_name: "staff",
      new_data: { kept_staff_ids: [...keepIds], deactivated_staff_ids: toDeactivate },
    });
    return toDeactivate;
  } catch (err) {
    console.error("[plan-guard] enforceActiveStaffLimit:", err instanceof Error ? err.message : "hata");
    return [];
  }
}
