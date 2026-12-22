import Link from "next/link";
import { AnalyticsCharts, type MonthlySale } from "@/components/analytics/AnalyticsCharts";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { DealStatusBadge, PriorityBadge } from "@/components/ui/StatusBadge";
import { requireUser } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import {
  ACTIVE_DEAL_STATUSES,
  DEAL_STATUSES,
  type CustomerType,
  type DealStatus,
  type InteractionType,
  type TaskPriority,
} from "@/lib/types";

const statusDot: Record<DealStatus, string> = {
  new: "bg-info",
  in_progress: "bg-warning",
  negotiation: "bg-violet",
  completed: "bg-success",
  cancelled: "bg-danger",
};

const interactionTone: Record<InteractionType, "info" | "purple" | "neutral" | "success"> = {
  call: "info",
  meeting: "purple",
  email: "neutral",
  note: "success",
};

export default async function SimulationPage() {
  await requireUser();
  const locale = await getLocale();
  const t = getDictionary(locale);

  const demoDeals: Array<{
    title: string;
    customer: string;
    manager: string;
    amount: number;
    status: DealStatus;
    createdAt: string;
  }> = [
    {
      title: t.simulation.demoDeals[0],
      customer: t.simulation.demoCustomers[1],
      manager: t.simulation.demoManagers[0],
      amount: 2400000,
      status: "completed",
      createdAt: "2026-09-12",
    },
    {
      title: t.simulation.demoDeals[1],
      customer: t.simulation.demoCustomers[2],
      manager: t.simulation.demoManagers[1],
      amount: 1850000,
      status: "negotiation",
      createdAt: "2026-10-03",
    },
    {
      title: t.simulation.demoDeals[2],
      customer: t.simulation.demoCustomers[3],
      manager: t.simulation.demoManagers[2],
      amount: 860000,
      status: "in_progress",
      createdAt: "2026-10-21",
    },
    {
      title: t.simulation.demoDeals[3],
      customer: t.simulation.demoCustomers[0],
      manager: t.simulation.demoManagers[0],
      amount: 540000,
      status: "new",
      createdAt: "2026-11-08",
    },
    {
      title: t.simulation.demoDeals[4],
      customer: t.simulation.demoCustomers[0],
      manager: t.simulation.demoManagers[1],
      amount: 320000,
      status: "completed",
      createdAt: "2026-10-18",
    },
    {
      title: t.simulation.demoDeals[5],
      customer: t.simulation.demoCustomers[4],
      manager: t.simulation.demoManagers[2],
      amount: 410000,
      status: "cancelled",
      createdAt: "2026-08-15",
    },
  ];

  const demoCustomers: Array<{
    name: string;
    type: CustomerType;
    email: string;
    phone: string;
  }> = [
    { name: t.simulation.demoCustomers[0], type: "individual", email: "aruzhan@mail.kz", phone: "+7 701 100 20 30" },
    { name: t.simulation.demoCustomers[1], type: "company", email: "info@astanalogistics.kz", phone: "+7 717 200 40 50" },
    { name: t.simulation.demoCustomers[2], type: "company", email: "sales@almatyretail.kz", phone: "+7 727 300 60 70" },
    { name: t.simulation.demoCustomers[3], type: "individual", email: "erlan@mail.kz", phone: "+7 702 400 80 90" },
    { name: t.simulation.demoCustomers[4], type: "company", email: "office@saryarka.kz", phone: "+7 721 500 10 20" },
  ];

  const demoTasks: Array<{
    title: string;
    assignee: string;
    priority: TaskPriority;
    dueAt: string;
    completed: boolean;
  }> = [
    {
      title: t.simulation.demoTasks[0],
      assignee: t.simulation.demoManagers[0],
      priority: "high",
      dueAt: "2026-12-23",
      completed: false,
    },
    {
      title: t.simulation.demoTasks[1],
      assignee: t.simulation.demoManagers[1],
      priority: "urgent",
      dueAt: "2026-12-20",
      completed: false,
    },
    {
      title: t.simulation.demoTasks[2],
      assignee: t.simulation.demoManagers[2],
      priority: "medium",
      dueAt: "2026-12-26",
      completed: true,
    },
    {
      title: t.simulation.demoTasks[3],
      assignee: t.simulation.demoManagers[0],
      priority: "low",
      dueAt: "2026-12-28",
      completed: false,
    },
  ];

  const demoInteractions: Array<{ type: InteractionType; content: string; date: string }> = [
    { type: "call", content: t.simulation.demoInteractions[0], date: "2026-11-02" },
    { type: "meeting", content: t.simulation.demoInteractions[1], date: "2026-11-14" },
    { type: "email", content: t.simulation.demoInteractions[2], date: "2026-11-21" },
  ];

  const activeDeals = demoDeals.filter((deal) => ACTIVE_DEAL_STATUSES.includes(deal.status));
  const completedDeals = demoDeals.filter((deal) => deal.status === "completed");
  const activeValue = activeDeals.reduce((sum, deal) => sum + deal.amount, 0);
  const completedValue = completedDeals.reduce((sum, deal) => sum + deal.amount, 0);
  const conversionRate =
    demoDeals.length > 0
      ? `${Math.round((completedDeals.length / demoDeals.length) * 100)}%`
      : "—";
  const averageDealValue =
    completedDeals.length > 0
      ? formatMoney(completedValue / completedDeals.length, locale)
      : "—";

  const monthly: MonthlySale[] = [
    { key: "2026-09", label: monthLabel(locale, 2026, 8), total: 2400000, count: 1 },
    { key: "2026-10", label: monthLabel(locale, 2026, 9), total: 320000, count: 1 },
  ];

  const statusData = DEAL_STATUSES.map((status) => ({
    status,
    label: t.dealStatus[status],
    count: demoDeals.filter((deal) => deal.status === status).length,
  }));

  const managerStats = t.simulation.demoManagers.map((name) => {
    const deals = demoDeals.filter((deal) => deal.manager === name);
    return {
      name,
      deals: deals.length,
      active: deals.filter((deal) => ACTIVE_DEAL_STATUSES.includes(deal.status)).length,
      completed: deals.filter((deal) => deal.status === "completed").length,
      total: deals.reduce((sum, deal) => sum + deal.amount, 0),
    };
  });

  return (
    <>
      <PageHeader
        title={t.simulation.title}
        description={t.simulation.description}
        actions={
          <Badge tone="purple">{t.simulation.badge}</Badge>
        }
      />

      <div className="glass-panel mb-4 flex flex-wrap items-start gap-3 rounded-card p-4 md:p-5 text-on-primary-container">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#0b8390] to-[#00545e] text-white shadow-[0_4px_12px_rgba(0,84,94,0.25),inset_0_1px_0_rgba(255,255,255,0.4)]">
          <Icon name="simulation" className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t.simulation.noticeTitle}</p>
          <p className="mt-1 text-sm leading-relaxed opacity-85">{t.simulation.notice}</p>
        </div>
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t.analytics.totalCustomers}
          value={demoCustomers.length}
          icon="customers"
        />
        <StatCard
          label={t.analytics.activeDeals}
          value={activeDeals.length}
          hint={`${t.analytics.totalDeals}: ${demoDeals.length}`}
          icon="deals"
        />
        <StatCard
          label={t.analytics.activeDealsValue}
          value={formatMoney(activeValue, locale)}
          icon="wallet"
        />
        <StatCard
          label={t.analytics.conversionRate}
          value={conversionRate}
          hint={averageDealValue !== "—" ? `${t.analytics.avgDealValue}: ${averageDealValue}` : undefined}
          icon="analytics"
        />
      </div>

      <AnalyticsCharts
        monthly={monthly}
        statusData={statusData}
        dictionary={t}
        locale={locale}
      />

      <Card className="mt-4">
        <h2 className="mb-4 text-base font-semibold tracking-tight text-foreground">
          {t.simulation.dealsSection}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted">
              <tr className="border-b border-border">
                <th className="pb-3 pr-4 font-medium">{t.deals.name}</th>
                <th className="pb-3 pr-4 font-medium">{t.deals.customer}</th>
                <th className="pb-3 pr-4 font-medium">{t.deals.manager}</th>
                <th className="pb-3 pr-4 font-medium">{t.deals.amount}</th>
                <th className="pb-3 pr-4 font-medium">{t.deals.status}</th>
                <th className="pb-3 font-medium">{t.common.createdAt}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {demoDeals.map((deal) => (
                <tr key={deal.title} className="transition-colors hover:bg-white/45">
                  <td className="py-3 pr-4 font-medium text-foreground">{deal.title}</td>
                  <td className="py-3 pr-4 text-muted">{deal.customer}</td>
                  <td className="py-3 pr-4 text-muted">{deal.manager}</td>
                  <td className="whitespace-nowrap py-3 pr-4 font-semibold tabular-nums">
                    {formatMoney(deal.amount, locale)}
                  </td>
                  <td className="py-3 pr-4">
                    <DealStatusBadge status={deal.status} dictionary={t} />
                  </td>
                  <td className="whitespace-nowrap py-3 text-muted">
                    {formatDate(deal.createdAt, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="mb-4 text-base font-semibold tracking-tight text-foreground">
          {t.simulation.kanbanSection}
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {DEAL_STATUSES.map((status) => {
            const columnDeals = demoDeals.filter((deal) => deal.status === status);
            return (
              <section
                key={status}
                className="glass-tile w-[230px] shrink-0 rounded-card p-3 xl:w-auto xl:flex-1"
              >
                <div className="mb-3 flex items-center justify-between gap-2 px-1 pt-1">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <span
                      className={`h-2 w-2 rounded-full ${statusDot[status]}`}
                      aria-hidden="true"
                    />
                    {t.dealStatus[status]}
                  </h3>
                  <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-muted">
                    {columnDeals.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {columnDeals.length === 0 ? (
                    <p className="rounded-card border border-dashed border-outline/50 px-3 py-6 text-center text-xs text-muted">
                      {t.kanban.noDeals}
                    </p>
                  ) : (
                    columnDeals.map((deal) => (
                      <div
                        key={deal.title}
                        className="glass-panel rounded-card p-3"
                      >
                        <p className="text-sm font-semibold leading-snug text-foreground">
                          {deal.title}
                        </p>
                        <p className="mt-1 text-xs text-muted">{deal.customer}</p>
                        <p className="mt-2 text-sm font-semibold tabular-nums text-foreground">
                          {formatMoney(deal.amount, locale)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">{deal.manager}</p>
                      </div>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-base font-semibold tracking-tight text-foreground">
            {t.simulation.tasksSection}
          </h2>
          <ul className="divide-y divide-border/70">
            {demoTasks.map((task) => (
              <li
                key={task.title}
                className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{task.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {task.assignee} · {formatDate(task.dueAt, locale)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <PriorityBadge priority={task.priority} dictionary={t} />
                  <Badge tone={task.completed ? "success" : "neutral"} dot>
                    {task.completed ? t.tasks.completed : t.tasks.pending}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold tracking-tight text-foreground">
            {t.simulation.customersSection}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr className="border-b border-border">
                  <th className="pb-3 pr-4 font-medium">{t.customers.name}</th>
                  <th className="pb-3 pr-4 font-medium">{t.customers.type}</th>
                  <th className="pb-3 font-medium">{t.customers.email}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {demoCustomers.map((customer) => (
                  <tr key={customer.name}>
                    <td className="py-3 pr-4 font-medium text-foreground">{customer.name}</td>
                    <td className="py-3 pr-4">
                      <Badge tone={customer.type === "company" ? "info" : "neutral"}>
                        {t.customerType[customer.type]}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted">{customer.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-base font-semibold tracking-tight text-foreground">
            {t.simulation.managersSection}
          </h2>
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
                {managerStats.map((manager) => (
                  <tr key={manager.name}>
                    <td className="py-3 pr-4 font-medium text-foreground">{manager.name}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{manager.deals}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{manager.active}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{manager.completed}</td>
                    <td className="py-3 text-right font-semibold tabular-nums">
                      {formatMoney(manager.total, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold tracking-tight text-foreground">
            {t.simulation.interactionsSection}
          </h2>
          <ol className="space-y-5">
            {demoInteractions.map((interaction, index) => (
              <li key={interaction.date} className="relative border-l-2 border-primary/25 pl-4">
                <span
                  className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge tone={interactionTone[interaction.type]}>
                    {t.interactionType[interaction.type]}
                  </Badge>
                  <span className="text-muted">{formatDate(interaction.date, locale)}</span>
                  <span className="text-muted">· {t.simulation.demoCustomers[index]}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                  {interaction.content}
                </p>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">{t.simulation.notice}</p>
        <Link href="/analytics" className={buttonStyles("secondary", "", "sm")}>
          {t.nav.analytics}
        </Link>
      </div>
    </>
  );
}

function monthLabel(locale: "kk" | "ru", year: number, monthIndex: number) {
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "kk-KZ", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex, 1)));
}
