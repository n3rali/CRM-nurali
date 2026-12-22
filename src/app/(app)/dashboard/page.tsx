import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import {
  DealStatusBadge,
  PriorityBadge,
  dealStatusDot,
} from "@/components/ui/StatusBadge";
import { requireManager } from "@/lib/auth";
import { formatDate, formatMoney, isOverdue } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import {
  ACTIVE_DEAL_STATUSES,
  DEAL_STATUSES,
  type Deal,
  type Task,
} from "@/lib/types";

const heroBars = [30, 46, 38, 58, 48, 72, 60, 84, 56, 68, 42, 54];

export default async function DashboardPage() {
  const { supabase, profile } = await requireManager();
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
      "id, title, due_at, priority, is_completed, assignee_id, profiles!tasks_assignee_id_fkey(full_name, email)",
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

      <div className="mb-4 grid gap-4 lg:grid-cols-12">
        <section className="panel-hero rounded-card p-6 md:p-8 lg:col-span-8">
          <div className="relative z-10 flex h-full flex-col">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-white/80">
                {t.dashboard.pipelineValue}
              </p>
              <Link href="/deals" className={buttonStyles("inverse", "", "sm")}>
                {t.dashboard.viewAll}
              </Link>
            </div>

            <p className="num-dots num-dots-light mt-5 break-words text-[clamp(2rem,4.2vw,3.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
              {formatMoney(activeValue)}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {t.dashboard.activeDeals}:
                <span className="font-extrabold tabular-nums">{activeDeals.length}</span>
              </span>
            </div>

            {totalDeals > 0 && (
              <div className="mt-auto pt-10">
                <div className="flex h-2 gap-1 overflow-hidden rounded-full bg-white/20">
                  {statusCounts
                    .filter((item) => item.count > 0)
                    .map((item) => (
                      <span
                        key={item.status}
                        className={`h-full rounded-full ${dealStatusDot[item.status]}`}
                        style={{ flexGrow: item.count, flexBasis: 0 }}
                      />
                    ))}
                </div>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-white/90">
                  {statusCounts.map((item) => (
                    <li key={item.status} className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${dealStatusDot[item.status]}`}
                        aria-hidden="true"
                      />
                      {t.dealStatus[item.status]}
                      <span className="font-extrabold tabular-nums text-white">{item.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 hidden h-28 items-end justify-end gap-1.5 px-8 opacity-60 md:flex"
          >
            {heroBars.map((height, index) => (
              <span
                key={index}
                className="dot-bars w-2 rounded-full"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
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
            hint={formatMoney(completedValue)}
            icon="check"
            tone="rose"
          />
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold tracking-[-0.01em] text-foreground">
              {t.dashboard.recentDeals}
            </h2>
            <Link
              href="/deals"
              className="inline-flex items-center rounded-full bg-surface-low px-3 py-1.5 text-xs font-bold text-foreground/75 transition-colors hover:bg-accent-soft hover:text-foreground"
            >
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
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {deal.title}
                    </Link>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span>{deal.customers?.full_name ?? "—"}</span>
                      <span>{formatDate(deal.created_at, locale)}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span className="text-sm font-bold tabular-nums">
                      {formatMoney(Number(deal.amount))}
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
            <h2 className="text-[15px] font-bold tracking-[-0.01em] text-foreground">
              {t.dashboard.upcomingTasks}
            </h2>
            <Link
              href="/tasks"
              className="inline-flex items-center rounded-full bg-surface-low px-3 py-1.5 text-xs font-bold text-foreground/75 transition-colors hover:bg-accent-soft hover:text-foreground"
            >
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
                        className="font-semibold text-foreground hover:text-primary hover:underline"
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
