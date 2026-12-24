import Link from "next/link";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { createTaskAction } from "@/lib/actions/tasks";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Customer, Profile } from "@/lib/types";

export default async function NewTaskPage() {
  const { supabase, profile } = await requireUser();
  const t = getDictionary(await getLocale());
  const isAdmin = profile.role === "admin";
  const isManager = isAdmin || profile.role === "manager";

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
        title={t.tasks.createTitle}
        actions={
          <Link href="/tasks" className={buttonStyles("ghost")}>
            <Icon name="arrowLeft" className="h-4 w-4" />
            {t.tasks.backToList}
          </Link>
        }
      />
      <Card className="max-w-3xl">
        <TaskForm
          action={createTaskAction}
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
        />
      </Card>
    </>
  );
}
