import Link from "next/link";
import { notFound } from "next/navigation";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import { ConfirmActionForm } from "@/components/ui/ConfirmActionForm";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { deleteTaskAction, updateTaskAction } from "@/lib/actions/tasks";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Customer, Profile, Task } from "@/lib/types";
import { isValidUuid } from "@/lib/validation";

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase, profile } = await requireUser();
  const t = getDictionary(await getLocale());
  const { id } = await params;
  const isAdmin = profile.role === "admin";
  const isManager = isAdmin || profile.role === "manager";

  if (!isValidUuid(id)) notFound();

  const { data: taskData } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!taskData) notFound();

  const [profilesResult, customersResult] = await Promise.all([
    isAdmin
      ? supabase
          .from("profiles")
          .select("id, full_name, email")
          .eq("is_active", true)
          .order("full_name", { ascending: true })
      : Promise.resolve({ data: [] }),
    isManager
      ? supabase
          .from("customers")
          .select("id, full_name")
          .is("deleted_at", null)
          .order("full_name", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <>
      <PageHeader
        title={t.tasks.editTitle}
        actions={
          <Link href="/tasks" className={buttonStyles("ghost")}>
            <Icon name="arrowLeft" className="h-4 w-4" />
            {t.tasks.backToList}
          </Link>
        }
      />
      <Card className="max-w-3xl">
        <TaskForm
          action={updateTaskAction}
          dictionary={t}
          submitLabel={t.common.save}
          managers={(profilesResult.data ?? []) as Pick<Profile, "id" | "full_name" | "email">[]}
          customers={
            isManager
              ? ((customersResult.data ?? []) as Pick<Customer, "id" | "full_name">[])
              : undefined
          }
          isAdmin={isAdmin}
          currentUserName={profile.full_name || profile.email}
          task={taskData as Task}
        />
        <div className="mt-6 border-t border-border pt-4">
          {isAdmin && (
            <ConfirmActionForm
              action={deleteTaskAction}
              confirmMessage={t.tasks.deleteConfirm}
              submitLabel={t.common.delete}
              pendingLabel={t.common.loading}
              className="space-y-2"
            >
              <input type="hidden" name="id" value={taskData.id} />
            </ConfirmActionForm>
          )}
        </div>
      </Card>
    </>
  );
}
