import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { DealStatusBadge, PriorityBadge } from "@/components/ui/StatusBadge";
import { requireUser } from "@/lib/auth";
import { formatDate, formatMoney, isOverdue } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import {
  ACTIVE_DEAL_STATUSES,
  DEAL_STATUSES,
  type Deal,
  type DealStatus,
  type Task,
} from "@/lib/types";

const segmentColors: Record<DealStatus, string> = {
  new: "bg-[#8ee3ee]",
  in_progress: "bg-[#ffd38f]",
  negotiation: "bg-[#d9c6ff]",
  completed: "bg-[#93e3bf]",
  cancelled: "bg-[#ffb4ab]",
};

export default async function DashboardPage() {
  const { supabase, profile } = await requireUser();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const isAdmin = profile.role === "admin";

  let dealsQuery = supabase
    .from("deals")
    .select(
      "id, title, amount, status, manager_id, closed_at, created_at, customers(full_name), profiles(full_name, email)",
    )
    .order("created_at", { ascending: false });

  if (!isAdmin) {
    dealsQuery = dealsQuery.eq("manager_id", profile.id);
  }

  let tasksQuery = supabase
    .from("tasks")
    .select(
      "id, title, due_at, priority, is_completed, assignee_id, profiles(full_name, email)",
    )
    .eq("is_completed", false)
    .order("due_at", { ascending: true, nullsFirst: false })
    .limit(5);

  if (!isAdmin) {
    tasksQuery = tasksQuery.eq("assignee_id", profile.id);
  }

  const [customersResult, dealsResult, tasksResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    dealsQuery,
    tasksQuery,
  ]);

  const deals = (dealsResult.data ?? []) as unknown as Deal[];
  const upcomingTasks = (tasksResult.data ?? []) as unknown as Task[];
  const activeDeals = deals.filter((deal) => ACTIVE_DEAL_STATUSES.includes(deal.status));
  const activeValue = activeDeals.reduce((sum, deal) => sum + Number(deal.amount), 0);
  const completedDeals = deals.filter((deal) => deal.status === "completed");
  const completedValue = completedDeals.reduce((sum, deal) => sum + Number(deal.amount), 0);
  const statusCounts = DEAL_STATUSES.map((status) => ({
    status,
    count: deals.filter((deal) => deal.status === status).length,
  }));
  const totalDeals = deals.length;

  return (
    <>
      <PageHeader
        title={t.dashboard.title}
        description={t.dashboard.description}
        actions={
          <>
            <Link href="/deals/new" className={buttonStyles("secondary")}>
              <Icon name="plus" className="h-4 w-4" />
              {t.deals.createTitle}
            </Link>
            <Link href="/customers/new" className={buttonStyles("primary")}>
              <Icon name="plus" className="h-4 w-4" />
              {t.customers.createTitle}
            </Link>
          </>
        }
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-12">
        <section className="glass-hero rounded-card p-6 text-primary-foreground lg:col-span-8 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/80">{t.dashboard.pipelineValue}</p>
              <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums md:text-4xl">
                {formatMoney(activeValue, locale)}
              </p>
              <p className="mt-2 text-sm text-white/80">
                {t.dashboard.activeDeals}:{" "}
                <span className="font-semibold text-white tabular-nums">{activeDeals.length}</span>
              </p>
            </div>
            <Link href="/deals" className={buttonStyles("inverse", "", "sm")}>
              {t.dashboard.viewAll}
            </Link>
          </div>

          {totalDeals > 0 && (
            <div className="mt-8">
              <div className="flex h-2.5 gap-1 overflow-hidden rounded-full bg-white/15">
                {statusCounts
                  .filter((item) => item.count > 0)
                  .map((item) => (
                    <span
                      key={item.status}
                      className={`h-full rounded-full ${segmentColors[item.status]}`}
                      style={{ flexGrow: item.count, flexBasis: 0 }}
                    />
                  ))}
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/85">
                {statusCounts.map((item) => (
                  <li key={item.status} className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${segmentColors[item.status]}`}
                      aria-hidden="true"
                    />
                    {t.dealStatus[item.status]}
                    <span className="font-semibold text-white tabular-nums">{item.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <StatCard
            label={t.dashboard.totalCustomers}
            value={customersResult.count ?? 0}
            icon="customers"
          />
          <StatCard
            label={t.dashboard.completedDeals}
            value={completedDeals.length}
            hint={formatMoney(completedValue, locale)}
            icon="check"
          />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              {t.dashboard.recentDeals}
            </h2>
            <Link href="/deals" className="text-sm font-medium text-primary hover:underline">
              {t.dashboard.viewAll}
            </Link>
          </div>
          {deals.length === 0 ? (
            <EmptyState title={t.dashboard.noRecentDeals} className="border-0 bg-transparent py-10" />
          ) : (
            <ul className="divide-y divide-border/70">
              {deals.slice(0, 5).map((deal) => (
                <li
                  key={deal.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/deals/${deal.id}/edit`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {deal.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span>{deal.customers?.full_name ?? "—"}</span>
                      <span>{formatDate(deal.created_at, locale)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatMoney(Number(deal.amount), locale)}
                    </span>
                    <DealStatusBadge status={deal.status} dictionary={t} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              {t.dashboard.upcomingTasks}
            </h2>
            <Link href="/tasks" className="text-sm font-medium text-primary hover:underline">
              {t.dashboard.viewAll}
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <EmptyState
              title={t.dashboard.noUpcomingTasks}
              className="border-0 bg-transparent py-10"
            />
          ) : (
            <ul className="divide-y divide-border/70">
              {upcomingTasks.map((task) => {
                const overdue = isOverdue(task.due_at, task.is_completed);
                return (
                  <li
                    key={task.id}
                    className="flex flex-wrap items-start justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/tasks/${task.id}/edit`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {task.title}
                      </Link>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <span>{task.due_at ? formatDate(task.due_at, locale) : "—"}</span>
                        {task.profiles?.full_name && <span>{task.profiles.full_name}</span>}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {overdue && <Badge tone="danger">{t.dashboard.overdue}</Badge>}
                      <PriorityBadge priority={task.priority} dictionary={t} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
