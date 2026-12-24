import Link from "next/link";
import { ActionForm } from "@/components/ui/ActionForm";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { PriorityBadge } from "@/components/ui/StatusBadge";
import { requireUser } from "@/lib/auth";
import { formatDateTime, isOverdue } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import { toggleTaskAction } from "@/lib/actions/tasks";
import { TASK_PRIORITIES, type Profile, type Task, type TaskPriority } from "@/lib/types";
import { isValidUuid } from "@/lib/validation";

const STATUS_FILTERS = ["pending", "completed", "overdue"] as const;

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; priority?: string; assignee?: string }>;
}) {
  const { supabase, profile } = await requireUser();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const params = await searchParams;
  const isAdmin = profile.role === "admin";
  const status = STATUS_FILTERS.includes(params.status as (typeof STATUS_FILTERS)[number])
    ? params.status!
    : "";
  const priority = TASK_PRIORITIES.includes(params.priority as TaskPriority)
    ? (params.priority as TaskPriority)
    : "";
  const assigneeId = isValidUuid(params.assignee ?? "") ? params.assignee! : "";

  let query = supabase
    .from("tasks")
    .select(
      "id, title, due_at, priority, is_completed, assignee_id, customer_id, created_at, profiles!tasks_assignee_id_fkey(full_name, email), customers!tasks_customer_id_fkey(full_name)",
    )
    .order("is_completed", { ascending: true })
    .order("due_at", { ascending: true, nullsFirst: false });

  if (priority) query = query.eq("priority", priority);
  if (isAdmin && assigneeId) query = query.eq("assignee_id", assigneeId);

  if (status === "completed") {
    query = query.eq("is_completed", true);
  } else if (status === "pending") {
    query = query.eq("is_completed", false);
  } else if (status === "overdue") {
    query = query
      .eq("is_completed", false)
      .not("due_at", "is", null)
      .lt("due_at", new Date().toISOString());
  }

  const [tasksResult, managersResult] = await Promise.all([
    query,
    isAdmin
      ? supabase
          .from("profiles")
          .select("id, full_name, email")
          .eq("is_active", true)
          .order("full_name", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  const tasks = (tasksResult.data ?? []) as unknown as Task[];
  const managers = (managersResult.data ?? []) as Pick<Profile, "id" | "full_name" | "email">[];

  return (
    <>
      <PageHeader
        title={t.tasks.title}
        description={t.tasks.description}
        actions={
          <Link href="/tasks/new" className={buttonStyles("primary")}>
            <Icon name="plus" className="h-4 w-4" />
            {t.tasks.createTitle}
          </Link>
        }
      />

      <form className="panel mb-4 flex flex-wrap items-end gap-3 rounded-card p-4 md:p-5">
        <div className="w-full space-y-1.5 sm:w-48">
          <label htmlFor="status" className="text-[11px] font-bold uppercase tracking-[0.09em] text-muted">
            {t.tasks.filterStatus}
          </label>
          <Select id="status" name="status" defaultValue={status}>
            <option value="">{t.common.all}</option>
            <option value="pending">{t.tasks.pending}</option>
            <option value="completed">{t.tasks.completed}</option>
            <option value="overdue">{t.tasks.overdue}</option>
          </Select>
        </div>
        <div className="w-full space-y-1.5 sm:w-48">
          <label htmlFor="priority" className="text-[11px] font-bold uppercase tracking-[0.09em] text-muted">
            {t.tasks.filterPriority}
          </label>
          <Select id="priority" name="priority" defaultValue={priority}>
            <option value="">{t.common.all}</option>
            {TASK_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {t.priority[item]}
              </option>
            ))}
          </Select>
        </div>
        {isAdmin && (
          <div className="min-w-[200px] flex-1 space-y-1.5">
            <label htmlFor="assignee" className="text-[11px] font-bold uppercase tracking-[0.09em] text-muted">
              {t.tasks.filterAssignee}
            </label>
            <Select id="assignee" name="assignee" defaultValue={assigneeId}>
              <option value="">{t.common.all}</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.full_name || manager.email}
                </option>
              ))}
            </Select>
          </div>
        )}
        <button type="submit" className={buttonStyles("primary")}>
          <Icon name="search" className="h-4 w-4" />
          {t.common.filter}
        </button>
        <Link href="/tasks" className={buttonStyles("ghost")}>
          {t.common.reset}
        </Link>
      </form>

      {tasks.length === 0 ? (
        <EmptyState
          title={t.tasks.noTasks}
          description={t.tasks.noTasksDescription}
          action={
            <Link href="/tasks/new" className={buttonStyles("primary")}>
              {t.tasks.createTitle}
            </Link>
          }
        />
      ) : (
        <div className="panel overflow-hidden rounded-card">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-low/70 text-[11px] uppercase tracking-[0.09em] text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">{t.tasks.name}</th>
                <th className="px-4 py-3 font-medium">{t.tasks.assignee}</th>
                <th className="px-4 py-3 font-medium">{t.tasks.customer}</th>
                <th className="px-4 py-3 font-medium">{t.tasks.priority}</th>
                <th className="px-4 py-3 font-medium">{t.tasks.dueAt}</th>
                <th className="px-4 py-3 font-medium">{t.tasks.filterStatus}</th>
                <th className="px-4 py-3 font-medium">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {tasks.map((task) => {
                const overdue = isOverdue(task.due_at, task.is_completed);
                return (
                  <tr key={task.id} className="transition-colors hover:bg-surface-high/60">
                    <td className="px-4 py-3.5 font-medium text-foreground">{task.title}</td>
                    <td className="px-4 py-3.5 text-muted">
                      {task.profiles?.full_name || task.profiles?.email || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-muted">{task.customers?.full_name ?? "—"}</td>
                    <td className="px-4 py-3.5">
                      <PriorityBadge priority={task.priority} dictionary={t} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                      <span className={overdue ? "font-medium text-danger" : ""}>
                        {formatDateTime(task.due_at, locale)}
                      </span>
                      {overdue && (
                        <span className="ml-2 inline-flex">
                          <Badge tone="danger">{t.tasks.overdue}</Badge>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={task.is_completed ? "success" : "neutral"} dot>
                        {task.is_completed ? t.tasks.completed : t.tasks.pending}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 align-top">
                      <div className="flex flex-col items-start gap-2">
                        <ActionForm
                          action={toggleTaskAction}
                          submitLabel={task.is_completed ? t.tasks.markIncomplete : t.tasks.markComplete}
                          pendingLabel={t.common.loading}
                          submitVariant="secondary"
                          submitSize="sm"
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input type="hidden" name="id" value={task.id} />
                          <input
                            type="hidden"
                            name="isCompleted"
                            value={task.is_completed ? "false" : "true"}
                          />
                        </ActionForm>
                        <Link
                          href={`/tasks/${task.id}/edit`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          {t.common.edit}
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </>
  );
}
