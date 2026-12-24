import type { MonthlySale } from "@/components/analytics/AnalyticsCharts";
import { LazyAnalyticsCharts } from "@/components/analytics/LazyAnalyticsCharts";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { requireManager } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import { ACTIVE_DEAL_STATUSES, DEAL_STATUSES, type Deal } from "@/lib/types";

export default async function AnalyticsPage() {
  const { supabase, profile } = await requireManager();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const isAdmin = profile.role === "admin";

  const [customersResult, dealsResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase
      .from("deals")
      .select(
        "id, title, amount, status, manager_id, closed_at, created_at, profiles(full_name, email)",
      )
      .order("created_at", { ascending: false }),
  ]);

  const deals = (dealsResult.data ?? []) as unknown as Deal[];
  const activeDeals = deals.filter((deal) => ACTIVE_DEAL_STATUSES.includes(deal.status));
  const completedDeals = deals.filter((deal) => deal.status === "completed");
  const activeValue = activeDeals.reduce((sum, deal) => sum + Number(deal.amount), 0);
  const completedValue = completedDeals.reduce((sum, deal) => sum + Number(deal.amount), 0);
  const conversionRate =
    deals.length > 0 ? `${Math.round((completedDeals.length / deals.length) * 100)}%` : "—";
  const averageDealValue =
    completedDeals.length > 0
      ? formatMoney(completedValue / completedDeals.length)
      : "—";

  const monthMap = new Map<string, { label: string; total: number; count: number }>();
  for (const deal of completedDeals) {
    if (!deal.closed_at) continue;
    const date = new Date(deal.closed_at);
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "kk-KZ", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
    const existing = monthMap.get(key) ?? { label, total: 0, count: 0 };
    existing.total += Number(deal.amount);
    existing.count += 1;
    monthMap.set(key, existing);
  }

  const monthly: MonthlySale[] = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => ({ key, ...value }));

  const statusData = DEAL_STATUSES.map((status) => ({
    status,
    label: t.dealStatus[status],
    count: deals.filter((deal) => deal.status === status).length,
  }));

  const managerMap = new Map<
    string,
    { name: string; deals: number; active: number; completed: number; total: number }
  >();
  if (isAdmin) {
    for (const deal of deals) {
      const existing = managerMap.get(deal.manager_id) ?? {
        name: deal.profiles?.full_name || deal.profiles?.email || t.admin.unknownUser,
        deals: 0,
        active: 0,
        completed: 0,
        total: 0,
      };
      existing.deals += 1;
      if (ACTIVE_DEAL_STATUSES.includes(deal.status)) existing.active += 1;
      if (deal.status === "completed") existing.completed += 1;
      existing.total += Number(deal.amount);
      managerMap.set(deal.manager_id, existing);
    }
  }

  const managers = Array.from(managerMap.values()).sort((a, b) => b.total - a.total);

  return (
    <>
      <PageHeader title={t.analytics.title} description={t.analytics.description} />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label={t.analytics.totalCustomers}
          value={customersResult.count ?? 0}
          icon="customers"
        />
        <StatCard
          label={t.analytics.activeDeals}
          value={activeDeals.length}
          hint={`${t.analytics.totalDeals}: ${deals.length}`}
          icon="deals"
        />
        <StatCard
          label={t.analytics.activeDealsValue}
          value={formatMoney(activeValue)}
          icon="wallet"
          tone="lime"
        />
        <StatCard
          label={t.analytics.completedDeals}
          value={completedDeals.length}
          hint={formatMoney(completedValue)}
          icon="check"
        />
        <StatCard
          label={t.analytics.conversionRate}
          value={conversionRate}
          hint={t.analytics.conversionRateHint}
          icon="analytics"
          tone="rose"
        />
        <StatCard
          label={t.analytics.avgDealValue}
          value={averageDealValue}
          hint={t.analytics.avgDealValueHint}
          icon="wallet"
        />
      </div>

      <LazyAnalyticsCharts
        monthly={monthly}
        statusData={statusData}
        dictionary={t}
      />

      {isAdmin && (
        <Card className="mt-4">
          <h2 className="mb-4 text-[15px] font-bold tracking-[-0.01em] text-foreground">
            {t.analytics.managerPerformance}
          </h2>
          {managers.length === 0 ? (
            <EmptyState title={t.analytics.noData} className="border-0 bg-transparent py-8" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted">
                  <tr className="border-b border-border">
                    <th className="pb-3 pr-4 font-medium">{t.analytics.manager}</th>
                    <th className="pb-3 pr-4 text-right font-medium">{t.analytics.dealsCount}</th>
                    <th className="pb-3 pr-4 text-right font-medium">{t.analytics.activeCount}</th>
                    <th className="pb-3 pr-4 text-right font-medium">
                      {t.analytics.completedCount}
                    </th>
                    <th className="pb-3 text-right font-medium">{t.analytics.totalValue}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {managers.map((manager) => (
                    <tr key={manager.name} className="transition-colors hover:bg-surface-high/60">
                      <td className="py-3 pr-4 font-medium text-foreground">{manager.name}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{manager.deals}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{manager.active}</td>
                      <td className="py-3 pr-4 text-right tabular-nums">{manager.completed}</td>
                      <td className="py-3 text-right font-semibold tabular-nums text-foreground">
                        {formatMoney(manager.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </>
  );
}
