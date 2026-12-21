import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { PriorityBadge, DealStatusBadge } from "@/components/ui/StatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import { buttonStyles } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { formatDate, formatMoney, isOverdue } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import { ACTIVE_DEAL_STATUSES, type Deal, type Task } from "@/lib/types";

export default async function DashboardPage() {
  const { supabase, profile } = await requireUser();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const isAdmin = profile.role === "admin";

  let dealsQuery = supabase
    .from("deals")
    .select("id, title, amount, status, manager_id, closed_at, created_at, customers(full_name), profiles(full_name, email)")
    .order("created_at", { ascending: false });

  if (!isAdmin) {
    dealsQuery = dealsQuery.eq("manager_id", profile.id);
  }

  let tasksQuery = supabase
    .from("tasks")
    .select("id, title, due_at, priority, is_completed, assignee_id, profiles(full_name, email)")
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

  return (
    <>
      <PageHeader title={t.dashboard.title} description={t.dashboard.description} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t.dashboard.totalCustomers}
          value={customersResult.count ?? 0}
        />
        <StatCard label={t.dashboard.activeDeals} value={activeDeals.length} />
        <StatCard
          label={t.dashboard.pipelineValue}
          value={formatMoney(activeValue, locale)}
        />
        <StatCard label={t.dashboard.completedDeals} value={completedDeals.length} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-semibold text-foreground">{t.dashboard.recentDeals}</h2>
            <Link href="/deals" className="text-sm text-primary hover:underline">
              {t.dashboard.viewAll}
            </Link>
          </div>
          {deals.length === 0 ? (
            <EmptyState title={t.dashboard.noRecentDeals} />
          ) : (
            <div className="divide-y divide-border">
              {deals.slice(0, 5).map((deal) => (
                <div key={deal.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/deals/${deal.id}/edit`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {deal.title}
                    </Link>
                    <p className="text-xs text-muted">
                      {deal.customers?.full_name ?? "—"} · {formatDate(deal.created_at, locale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{formatMoney(Number(deal.amount), locale)}</span>
                    <DealStatusBadge status={deal.status} dictionary={t} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="font-semibold text-foreground">{t.dashboard.upcomingTasks}</h2>
            <Link href="/tasks" className="text-sm text-primary hover:underline">
              {t.dashboard.viewAll}
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <EmptyState title={t.dashboard.noUpcomingTasks} />
          ) : (
            <div className="divide-y divide-border">
              {upcomingTasks.map((task) => {
                const overdue = isOverdue(task.due_at, task.is_completed);
                return (
                  <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <Link
                        href={`/tasks/${task.id}/edit`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {task.title}
                      </Link>
                      <p className="text-xs text-muted">
                        {task.due_at ? formatDate(task.due_at, locale) : "—"}
                        {task.profiles?.full_name ? ` · ${task.profiles.full_name}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {overdue && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                          {t.dashboard.overdue}
                        </span>
                      )}
                      <PriorityBadge priority={task.priority} dictionary={t} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <Link href="/customers/new" className={buttonStyles("primary")}>
          {t.customers.createTitle}
        </Link>
      </div>
    </>
  );
}
