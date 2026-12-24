import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Task, TaskPriority } from "@/lib/types";

const priorityDot: Record<TaskPriority, string> = {
  low: "bg-[var(--chart-muted)]",
  medium: "bg-[var(--chart-new)]",
  high: "bg-[var(--chart-progress)]",
  urgent: "bg-[var(--chart-cancelled)]",
};

function parseMonth(value: string | undefined, now: Date) {
  const match = value?.match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (match) {
    const year = Number(match[1]);
    if (year >= 2000 && year <= 2100) return { year, monthIndex: Number(match[2]) - 1 };
  }
  return { year: now.getUTCFullYear(), monthIndex: now.getUTCMonth() };
}

function monthParam(year: number, monthIndex: number) {
  const date = new Date(Date.UTC(year, monthIndex, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { supabase } = await requireUser();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const params = await searchParams;
  const now = new Date();
  const { year, monthIndex } = parseMonth(params.month, now);

  const monthStart = new Date(Date.UTC(year, monthIndex, 1));
  const monthEnd = new Date(Date.UTC(year, monthIndex + 1, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const firstWeekday = (monthStart.getUTCDay() + 6) % 7;
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const todayKey = now.toISOString().slice(0, 10);

  const { data } = await supabase
    .from("tasks")
    .select("id, title, due_at, priority, is_completed")
    .gte("due_at", monthStart.toISOString())
    .lt("due_at", monthEnd.toISOString())
    .order("due_at", { ascending: true });

  const tasks = (data ?? []) as Task[];
  const tasksByDay = new Map<string, Task[]>();
  for (const task of tasks) {
    if (!task.due_at) continue;
    const key = new Date(task.due_at).toISOString().slice(0, 10);
    const list = tasksByDay.get(key);
    if (list) list.push(task);
    else tasksByDay.set(key, [task]);
  }

  const intlLocale = locale === "ru" ? "ru-RU" : "kk-KZ";
  const monthLabel = new Intl.DateTimeFormat(intlLocale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthStart);
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(intlLocale, { weekday: "short", timeZone: "UTC" }).format(
      new Date(Date.UTC(2024, 0, 1 + index)),
    ),
  );

  return (
    <>
      <PageHeader
        title={t.calendar.title}
        description={t.calendar.description}
        actions={
          <>
            <Link
              href={`/calendar?month=${monthParam(year, monthIndex - 1)}`}
              aria-label={t.calendar.prevMonth}
              className={buttonStyles("secondary", "", "sm")}
            >
              <Icon name="arrowLeft" className="h-4 w-4" />
            </Link>
            <Link href="/calendar" className={buttonStyles("ghost", "", "sm")}>
              {t.calendar.today}
            </Link>
            <Link
              href={`/calendar?month=${monthParam(year, monthIndex + 1)}`}
              aria-label={t.calendar.nextMonth}
              className={buttonStyles("secondary", "", "sm")}
            >
              <Icon name="arrowLeft" className="h-4 w-4 rotate-180" />
            </Link>
          </>
        }
      />

      <div className="panel overflow-hidden rounded-card">
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h2 className="text-base font-semibold capitalize text-foreground">{monthLabel}</h2>
          {tasks.length === 0 && (
            <span className="text-xs font-medium text-muted">{t.calendar.noTasks}</span>
          )}
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-7 border-b border-border bg-surface-low/70">
              {weekdays.map((weekday) => (
                <div
                  key={weekday}
                  className="px-2 py-2 text-center text-[11px] font-bold uppercase tracking-[0.09em] text-muted"
                >
                  {weekday}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {Array.from({ length: totalCells }, (_, index) => {
                const day = index - firstWeekday + 1;
                const inMonth = day >= 1 && day <= daysInMonth;
                if (!inMonth) {
                  return (
                    <div
                      key={`blank-${index}`}
                      className={`min-h-[112px] border-b border-r border-border/60 bg-surface-low/30 ${
                        (index + 1) % 7 === 0 ? "border-r-0" : ""
                      }`}
                    />
                  );
                }
                const key = `${monthParam(year, monthIndex)}-${String(day).padStart(2, "0")}`;
                const dayTasks = tasksByDay.get(key) ?? [];
                const isToday = key === todayKey;
                const isLastRow = index >= totalCells - 7;
                return (
                  <div
                    key={key}
                    className={`min-h-[112px] border-b border-r border-border/60 p-2 ${
                      isToday ? "bg-accent-soft/40" : ""
                    } ${(index + 1) % 7 === 0 ? "border-r-0" : ""} ${
                      isLastRow ? "border-b-0" : ""
                    }`}
                  >
                    <div className="mb-1 flex justify-end">
                      <span
                        className={`grid h-6 w-6 place-items-center rounded-full text-xs font-semibold ${
                          isToday ? "bg-primary text-primary-on" : "text-muted"
                        }`}
                      >
                        {day}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {dayTasks.map((task) => (
                        <Link
                          key={task.id}
                          href={`/tasks/${task.id}/edit`}
                          title={task.title}
                          className={`flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-[11px] font-medium transition-colors ${
                            task.is_completed
                              ? "border-border/70 bg-surface-low/70 text-muted line-through"
                              : "border-border bg-surface text-foreground hover:bg-surface-low"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${priorityDot[task.priority]}`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{task.title}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
