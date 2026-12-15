import { createClient, createAdminClient, getSessionUser } from "@/lib/supabase/server";
import { getActiveMember } from "@/lib/active-org";
import { getEntitlements, isTrialActive, monthlyCampaignLimit } from "@/lib/entitlements";
import { getPlanUsage } from "@/lib/plan-usage";
import { isEphemeralOrg } from "@/lib/data-retention";
import { isMobileApp } from "@/lib/mobile-app";
import { PLANS, type PlanKey } from "@/lib/stripe/config";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { formatPrice, getPricingCurrencyFromHeaders } from "@/lib/pricing";
import { getTranslations, getLocale } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, CreditCard, Zap, Sparkles, Building2, Mail, Users, CalendarDays, Megaphone, Info, type LucideIcon } from "lucide-react";
import { HomeButton } from "@/components/dashboard/HomeButton";
import { ManageBillingButton } from "@/components/dashboard/ManageBillingButton";
import { CancelSubscriptionButton } from "@/components/dashboard/CancelSubscriptionButton";
import { ChangePlanButton } from "@/components/dashboard/ChangePlanButton";
import { isPlanBlockedForBusinessType } from "@/lib/plan-sector-rules";
import { WaUsageCard } from "@/components/dashboard/WaUsageCard";
import { AddonsPanel } from "@/components/dashboard/AddonsPanel";
import { getBranchInfo } from "@/lib/branches";
import Link from "next/link";

const PLAN_ORDER: PlanKey[] = ["lite", "mini", "starter", "pro", "business"];

const SUPPORT_EMAIL = "info@bysirius.com";

const PLAN_DETAILS = {
  trial: { icon: Zap, color: "text-gray-600" },
  lite: { icon: Zap, color: "text-teal-600" },
  mini: { icon: Zap, color: "text-sky-600" },
  starter: { icon: Zap, color: "text-blue-600" },
  pro: { icon: Sparkles, color: "text-primary" },
  business: { icon: Building2, color: "text-purple-600" },
};

export default async function AbonelikPage({
  searchParams,
}: {
  searchParams: Promise<{ wa_pack?: string; addon?: string }>;
}) {
  const { wa_pack: waPackParam, addon: addonParam } = await searchParams;
  const waPackStatus = waPackParam === "success" || waPackParam === "canceled" ? waPackParam : undefined;
  const t = await getTranslations();
  const locale = await getLocale();
  // Checkout (api/stripe/sms-pack) ile aynı para birimi tespiti → etiket ile tahsilat tutarı eşleşir.
  const smsCurrency = getPricingCurrencyFromHeaders(await headers());
  const supabase = await createClient();
  const user = await getSessionUser();
  if (!user) redirect("/auth/giris");

  const member = await getActiveMember(supabase);
  if (!member) redirect("/auth/kayit");

  const mobileApp = await isMobileApp();
  // Şube (Ek Şube paketi) ana işletmenin aboneliğine bağlıdır: plan/ödeme düğmeleri yerine
  // AddonsPanel'deki "ana işletmeye geç" kullanılır (şubeden Checkout açılamaz, bkz. api/stripe/checkout).
  const isBranch = !!(await getBranchInfo(member.org_id)).parent;

  const org = (member as unknown as { org_id: string; organizations: Record<string, unknown> }).organizations as {
    plan: string; subscription_status: string; trial_ends_at?: string;
    max_staff: number; max_appointments_monthly: number;
    feature_ai: boolean; feature_campaigns: boolean; feature_gamification: boolean;
    feature_api: boolean; feature_whitelabel: boolean;
    stripe_customer_id?: string | null;
    stripe_subscription_id?: string | null;
    type?: string | null;
  };

  const planDetail = PLAN_DETAILS[org.plan as keyof typeof PLAN_DETAILS] || PLAN_DETAILS.trial;
  const Icon = planDetail.icon;

  const planDisplayName = org.plan === "trial"
    ? t("dashboard.subscriptionPage.trialPlanName")
    : (PLANS[org.plan as PlanKey]?.name ?? "Business");

  const ent = getEntitlements(org);
  const trialActive = isTrialActive(org);
  const maxStaff = trialActive ? 999 : org.max_staff;
  const maxAppointments = trialActive ? 999999 : org.max_appointments_monthly;

  const admin = await createAdminClient();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();
  // Starter: ayda 1 kampanya (diğer planlarda null → gösterge yok). WhatsApp mesaj hakkı: <WaUsageCard>.
  const campaignLimit = monthlyCampaignLimit(org);
  const ephemeralPlan = isEphemeralOrg(org);
  const [{ count: staffCount }, { count: appointmentCountRaw }, campaignUsed, ephemeralApptUsed] = await Promise.all([
    admin.from("staff").select("id", { count: "exact", head: true }).eq("org_id", member.org_id).eq("is_active", true),
    admin.from("appointments").select("id", { count: "exact", head: true }).eq("org_id", member.org_id)
      .gte("created_at", monthStart).lt("created_at", monthEnd),
    campaignLimit !== null ? getPlanUsage(member.org_id, "campaign") : Promise.resolve(0),
    ephemeralPlan ? getPlanUsage(member.org_id, "appointment") : Promise.resolve(0),
  ]);
  const appointmentCount = ephemeralPlan ? ephemeralApptUsed : appointmentCountRaw;

  const currentPlanKey = org.plan === "trial" ? "pro" : (org.plan as PlanKey);
  const planFeatures = t.raw(`pricing.${currentPlanKey}.features`) as string[];
  const planNotIncluded = (t.raw(`pricing.${currentPlanKey}.notIncluded`) as string[] | undefined) ?? [];

  return (
    <div className="p-6 max-w-2xl space-y-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-primary/10 text-primary shrink-0">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary/70">{t("dashboard.subscriptionPage.eyebrow")}</span>
            <h1 className="text-2xl md:text-3xl font-bold brand-gradient-text leading-tight">{t("dashboard.subscriptionPage.title")}</h1>
          </div>
          <HomeButton />
        </div>
        <p className="text-muted-foreground text-sm mt-1">{t("dashboard.subscriptionPage.subtitle")}</p>
      </div>

      {/* Current plan */}
      <Card className="kpi-tile border-0 shadow-none">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{t("dashboard.subscriptionPage.currentPlan")}</CardTitle>
            <Badge
              variant="outline"
              className={
                org.subscription_status === "active" ? "bg-green-100 text-green-800 border-green-200" :
                org.subscription_status === "past_due" ? "bg-yellow-100 text-yellow-800 border-yellow-200" :
                "bg-red-100 text-red-800 border-red-200"
              }
            >
              {org.subscription_status === "active" ? t("dashboard.subscriptionPage.statusActive") :
               org.subscription_status === "past_due" ? t("dashboard.subscriptionPage.statusPastDue") : t("dashboard.subscriptionPage.statusCancelled")}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Icon className={`h-6 w-6 ${planDetail.color}`} />
            </div>
            <div>
              <p className="text-xl font-bold">
                {t("dashboard.subscriptionPage.planSuffix", { planName: planDisplayName })}
                {trialActive && (
                  <span className="ml-2 align-middle text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    {t("dashboard.subscriptionPage.proFeaturesActiveBadge")}
                  </span>
                )}
              </p>
              {org.plan === "trial" && org.trial_ends_at && (
                <p className="text-sm text-muted-foreground">
                  {t("dashboard.subscriptionPage.trialEnds", { date: new Date(org.trial_ends_at).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }) })}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <UsageMeter
              icon={Users}
              label={t("dashboard.subscriptionPage.staffLabel")}
              used={staffCount ?? 0}
              max={maxStaff}
              unlimitedLabel={t("dashboard.subscriptionPage.unlimited")}
            />
            <UsageMeter
              icon={CalendarDays}
              label={t("dashboard.subscriptionPage.appointmentsLabel")}
              used={appointmentCount ?? 0}
              max={maxAppointments}
              unlimitedLabel={t("dashboard.subscriptionPage.unlimited")}
            />
            {campaignLimit !== null && (
              <UsageMeter
                icon={Megaphone}
                label={t("dashboard.subscriptionPage.campaignsLabel")}
                used={Math.min(campaignUsed, campaignLimit)}
                max={campaignLimit}
                unlimitedLabel={t("dashboard.subscriptionPage.unlimited")}
              />
            )}
          </div>

          <div className="space-y-2">
            {planFeatures.map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>{f}</span>
              </div>
            ))}
            {planNotIncluded.map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm opacity-50">
                <span className="w-4 h-4 shrink-0 text-center text-[10px] text-muted-foreground">✕</span>
                <span className="text-muted-foreground line-through">{f}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Satın alma rehberi — YALNIZCA web (tarayıcı). Native uygulamada (App Store 3.1.1 / Play ödeme
          politikası) satın alma yönlendirmesi gösterilmez; şubede satın alma ana işletmeden yapılır. */}
      {!mobileApp && !isBranch && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Info className="h-4 w-4 text-primary shrink-0" />
            {t("dashboard.subscriptionPage.howToBuyTitle")}
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm text-muted-foreground">
            {(t.raw("dashboard.subscriptionPage.howToBuyItems") as string[]).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">{t("dashboard.subscriptionPage.howToBuyNote")}</p>
        </div>
      )}

      {isBranch ? null : mobileApp ? (
        <div className="space-y-2">
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border border-border font-medium hover:bg-accent transition-colors"
          >
            <Mail className="h-4 w-4" />
            {t("dashboard.subscriptionPage.contactSupport")}
          </a>
          <p className="text-xs text-center text-muted-foreground">
            {t("dashboard.subscriptionPage.appStoreNote")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {PLAN_ORDER.includes(org.plan as PlanKey) && org.stripe_subscription_id ? (
            // Zaten ödeyen bir abone: /auth/plan-sec'e (yeni Checkout Session
            // açar) DEĞİL, mevcut aboneliği güncelleyen change-plan akışına
            // gider — aksi halde yıllık ödeyen biri ikinci bir abonelik daha
            // satın alıp çift ücretlendirilirdi (bkz. change-plan/route.ts).
            // Diğer iki plan da gösterilir (yön fark etmez: yükselt/düşür),
            // fiyatı yüksek olan önce ve vurgulu (primary) render edilir.
            <div className="space-y-2">
              {(() => {
                const currentPrice = PLANS[org.plan as PlanKey].price_monthly;
                // Sağlık alanı işletmeleri (diyetisyen, doktor, diş kliniği) Mini Lite'a geçemez (sunucu da doğrular).
                const otherPlans = PLAN_ORDER.filter((p) => p !== org.plan && !isPlanBlockedForBusinessType(p, org.type));
                const nearestUpgrade = otherPlans
                  .filter((p) => PLANS[p].price_monthly > currentPrice)
                  .sort((a, b) => PLANS[a].price_monthly - PLANS[b].price_monthly)[0];
                return [...otherPlans]
                  .sort((a, b) => {
                    const aIsUpgrade = PLANS[a].price_monthly > currentPrice ? 0 : 1;
                    const bIsUpgrade = PLANS[b].price_monthly > currentPrice ? 0 : 1;
                    return aIsUpgrade !== bIsUpgrade
                      ? aIsUpgrade - bIsUpgrade
                      : PLANS[a].price_monthly - PLANS[b].price_monthly;
                  })
                  .map((target) => (
                    <ChangePlanButton
                      key={target}
                      targetPlan={target}
                      planName={PLANS[target].name}
                      currentPlan={org.plan}
                      label={t("dashboard.subscriptionPage.changeToPlan", { plan: PLANS[target].name })}
                      variant={target === nearestUpgrade ? "primary" : "outline"}
                    />
                  ));
              })()}
            </div>
          ) : org.plan === "trial" || org.plan === "lite" || org.plan === "mini" || org.plan === "starter" ? (
            <Link
              href="/auth/plan-sec"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              {org.plan === "trial" ? t("dashboard.subscriptionPage.compareAndStart") : t("dashboard.subscriptionPage.upgradeToPro")}
            </Link>
          ) : null}
          {org.stripe_customer_id && org.plan !== "trial" && (
            <ManageBillingButton label={t("dashboard.subscriptionPage.manageBilling")} />
          )}
          {org.stripe_subscription_id &&
            org.plan !== "trial" &&
            org.subscription_status !== "canceled" &&
            member.role === "owner" && (
              <CancelSubscriptionButton
                locale={locale}
                labels={{
                  trigger: t("dashboard.subscriptionPage.cancelSubscription"),
                  confirmTitle: t("dashboard.subscriptionPage.cancelConfirmTitle"),
                  confirmDescription: t("dashboard.subscriptionPage.cancelConfirmDescription"),
                  confirmButton: t("dashboard.subscriptionPage.cancelConfirmButton"),
                  cancelButton: t("dashboard.subscriptionPage.cancelDismissButton"),
                  loading: t("dashboard.subscriptionPage.cancelLoading"),
                  successToast: t("dashboard.subscriptionPage.cancelSuccessToast"),
                  errorToast: t("dashboard.subscriptionPage.cancelErrorToast"),
                  scheduledNote: t("dashboard.subscriptionPage.cancelScheduledNote"),
                  undo: t("dashboard.subscriptionPage.cancelUndo"),
                  undoLoading: t("dashboard.subscriptionPage.cancelUndoLoading"),
                  undoSuccessToast: t("dashboard.subscriptionPage.cancelUndoSuccessToast"),
                }}
              />
            )}
        </div>
      )}

      {/* WhatsApp mesaj hakkı + ek paketler (randevu mesajı). Satın alma yalnızca web'de,
          sahip/yönetici için; native uygulamada yalnızca bilgi. */}
      <WaUsageCard
        orgId={member.org_id}
        org={org}
        variant="full"
        mobileApp={mobileApp}
        canBuy={(member.role === "owner" || member.role === "manager") && !isBranch}
        returnStatus={waPackStatus}
      />

      <AddonsPanel
        orgId={member.org_id}
        role={member.role}
        plan={org.plan}
        subscriptionStatus={org.subscription_status}
        hasSubscription={!!org.stripe_subscription_id}
        mobileApp={mobileApp}
        returnStatus={addonParam === "success" || addonParam === "canceled" ? addonParam : undefined}
      />

      {org.plan === "trial" && !mobileApp && (
        <p className="text-xs text-center text-muted-foreground">
          {t("dashboard.subscriptionPage.trialBottomNote")}
        </p>
      )}
    </div>
  );
}

function UsageMeter({
  icon: Icon, label, used, max, unlimitedLabel,
}: {
  icon: LucideIcon;
  label: string;
  used: number;
  max: number;
  unlimitedLabel: string;
}) {
  const unlimited = max >= 999;
  const pct = unlimited ? 0 : Math.min(100, max > 0 ? Math.round((used / max) * 100) : 0);
  const nearLimit = !unlimited && pct >= 90;
  return (
    <div className="kpi-tile p-3.5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Icon className="h-3.5 w-3.5" /> {label}
        </span>
        <span className="text-sm font-bold tabular-nums">
          {used}{unlimited ? "" : ` / ${max}`}
          {unlimited && <span className="text-xs font-medium text-muted-foreground ml-1">{unlimitedLabel}</span>}
        </span>
      </div>
      {!unlimited && (
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${nearLimit ? "bg-amber-500" : "bg-primary"}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </div>
  );
}
