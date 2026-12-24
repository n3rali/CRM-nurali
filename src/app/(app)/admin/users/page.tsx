import { ActionForm } from "@/components/ui/ActionForm";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { StatCard } from "@/components/ui/StatCard";
import { toggleUserActiveAction, updateUserRoleAction } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Profile } from "@/lib/types";

export default async function AdminUsersPage() {
  const { supabase, user } = await requireAdmin();
  const locale = await getLocale();
  const t = getDictionary(locale);

  const [profilesResult, customersResult, dealsResult, tasksResult] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: true }),
    supabase
      .from("customers")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null),
    supabase.from("deals").select("id", { count: "exact", head: true }),
    supabase.from("tasks").select("id", { count: "exact", head: true }),
  ]);

  const users = (profilesResult.data ?? []) as Profile[];

  return (
    <>
      <PageHeader title={t.admin.title} description={t.admin.description} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t.admin.totalCustomers}
          value={customersResult.count ?? 0}
          icon="customers"
        />
        <StatCard label={t.admin.totalDeals} value={dealsResult.count ?? 0} icon="deals" />
        <StatCard label={t.admin.totalTasks} value={tasksResult.count ?? 0} icon="tasks" />
      </div>

      <Card>
        <h2 className="mb-4 text-[15px] font-bold tracking-[-0.01em] text-foreground">
          {t.admin.users}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-surface-low/70 text-[11px] uppercase tracking-[0.09em] text-muted">
              <tr>
                <th className="px-4 py-3.5 font-bold">{t.admin.user}</th>
                <th className="px-4 py-3.5 font-bold">{t.admin.email}</th>
                <th className="px-4 py-3.5 font-bold">{t.admin.role}</th>
                <th className="px-4 py-3.5 font-bold">{t.admin.status}</th>
                <th className="px-4 py-3.5 font-bold">{t.common.createdAt}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {users.map((item) => {
                const isSelf = item.id === user.id;
                return (
                  <tr key={item.id} className="align-top transition-colors hover:bg-surface-high/60">
                    <td className="px-4 py-4 font-medium">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>{item.full_name || "—"}</span>
                        {isSelf && <Badge tone="info">{t.admin.user}</Badge>}
                      </div>
                    </td>
                    <td className="break-all px-4 py-4 text-muted">{item.email}</td>
                    <td className="px-4 py-4">
                      {isSelf ? (
                        <Badge tone="purple">
                          {item.role === "admin"
                            ? t.admin.roleAdmin
                            : item.role === "manager"
                              ? t.admin.roleManager
                              : t.admin.roleEmployee}
                        </Badge>
                      ) : (
                        <ActionForm
                          action={updateUserRoleAction}
                          submitLabel={t.common.save}
                          pendingLabel={t.common.saving}
                          submitSize="sm"
                          className="flex flex-nowrap items-center gap-2"
                        >
                          <input type="hidden" name="userId" value={item.id} />
                          <div className="w-32 shrink-0">
                            <Select
                              name="role"
                              defaultValue={item.role}
                              aria-label={t.admin.role}
                            >
                              <option value="admin">{t.admin.roleAdmin}</option>
                              <option value="manager">{t.admin.roleManager}</option>
                              <option value="employee">{t.admin.roleEmployee}</option>
                            </Select>
                          </div>
                        </ActionForm>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap items-start gap-2">
                        {/* h-11 + pt-1 aligns the badge and h-9 action with the h-11 role select; feedback renders below via flex-col-reverse. */}
                        <span className="inline-flex h-11 items-center">
                          <Badge tone={item.is_active ? "success" : "danger"} dot>
                            {item.is_active ? t.admin.active : t.admin.inactive}
                          </Badge>
                        </span>
                        {!isSelf && (
                          <ActionForm
                            action={toggleUserActiveAction}
                            submitLabel={item.is_active ? t.admin.deactivate : t.admin.activate}
                            pendingLabel={t.common.saving}
                            submitVariant={item.is_active ? "danger" : "secondary"}
                            submitSize="sm"
                            submitClassName="whitespace-nowrap"
                            className="flex flex-col-reverse items-start gap-1 pt-1"
                          >
                            <input type="hidden" name="userId" value={item.id} />
                            <input
                              type="hidden"
                              name="isActive"
                              value={item.is_active ? "false" : "true"}
                            />
                          </ActionForm>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-muted">
                      {formatDate(item.created_at, locale)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
