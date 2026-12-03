import { createAdminClient } from "@/lib/supabase/server";
import { PLAN_USAGE_LIMITS } from "@/lib/entitlements";
import type { PlanKey } from "./config";

/** Tek aktif personelli planlar (Mini / Mini Lite). */
export function isSingleStaffPlan(plan: string | null | undefined): plan is "mini" | "lite" {
  return plan === "mini" || plan === "lite";
}

/**
 * Mini ve Mini Lite planları 1 aktif personelle sınırlıdır. İşletme denemede/Pro'da birden fazla
 * aktif personel eklemişse, bu plana geçerken fazla personel SİLİNMEZ — pasife alınır
 * (bkz. enforceSingleActiveStaff). Bu fonksiyon yalnızca "geçişte personel pasife alınacak mı?"
 * sorusunu yanıtlar; kullanıcıdan açık onay istemek için kullanılır (hata vermek için DEĞİL).
 * Diğer planlarda her zaman null (mevcut satın alma/plan değiştirme davranışı aynen korunur).
 *
 * @returns Planın sınırını aşan aktif personel sayısı (toplam aktif); aşım yoksa null.
 */
export async function activeStaffBlockingPlan(orgId: string, plan: PlanKey): Promise<number | null> {
  if (!isSingleStaffPlan(plan)) return null;
  const admin = await createAdminClient();
  const { count } = await admin
    .from("staff")
    .select("id", { count: "exact", head: true })
    .eq("org_id", orgId)
    .eq("is_active", true);
  return (count ?? 0) > PLAN_USAGE_LIMITS[plan].staff ? (count ?? 0) : null;
}

export function staffBlockingMessage(activeCount: number): string {
  return `Mini / Mini Lite plan 1 aktif personel içindir; şu an ${activeCount} aktif personeliniz var. Devam ederseniz yalnızca işletme sahibinin personel kaydı aktif kalır, diğer personel pasife alınır (silinmez; planı yükselttiğinizde yeniden etkinleştirebilirsiniz). Devam etmek için bunu onaylamanız gerekir.`;
}

/**
 * Mini / Mini Lite'a geçişte fazla aktif personeli PASİFE alır (silmez: randevu, prim ve geçmiş
 * kayıtları yerinde kalır; plan yükselince yeniden etkinleştirilebilir). Aktif kalan kayıt:
 *   1) işletme sahibinin bağlı olduğu personel kaydı (org_members.role='owner' → staff_id),
 *   2) yoksa en eski aktif personel.
 * Yalnızca verilen org'a dokunur (her sorguda org_id kapsamı), idempotenttir ve asla fırlatmaz —
 * webhook / plan değişikliği akışını bozmamalı.
 *
 * @returns Pasife alınan personel id'leri.
 */
export async function enforceSingleActiveStaff(orgId: string): Promise<string[]> {
  try {
    const admin = await createAdminClient();
    const { data: active } = await admin
      .from("staff")
      .select("id, created_at")
      .eq("org_id", orgId)
      .eq("is_active", true)
      .order("created_at", { ascending: true });
    const rows = (active ?? []) as { id: string; created_at: string | null }[];
    if (rows.length <= 1) return [];

    const { data: owner } = await admin
      .from("org_members")
      .select("staff_id")
      .eq("org_id", orgId)
      .eq("role", "owner")
      .not("staff_id", "is", null)
      .limit(1)
      .maybeSingle();
    const ownerStaffId = (owner as { staff_id?: string | null } | null)?.staff_id ?? null;
    const keepId = ownerStaffId && rows.some((r) => r.id === ownerStaffId) ? ownerStaffId : rows[0].id;
    const toDeactivate = rows.filter((r) => r.id !== keepId).map((r) => r.id);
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
      new_data: { kept_staff_id: keepId, deactivated_staff_ids: toDeactivate },
    });
    return toDeactivate;
  } catch (err) {
    console.error("[plan-guard] enforceSingleActiveStaff:", err instanceof Error ? err.message : "hata");
    return [];
  }
}
