import Link from "next/link";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { createTaskAction } from "@/lib/actions/tasks";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Profile } from "@/lib/types";

export default async function NewTaskPage() {
  const { supabase, profile } = await requireUser();
  const t = getDictionary(await getLocale());
  const isAdmin = profile.role === "admin";

  const { data } = isAdmin
    ? await supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("is_active", true)
        .order("full_name", { ascending: true })
    : { data: [] };

  return (
    <>
      <PageHeader
        title={t.tasks.createTitle}
        actions={
          <Link href="/tasks" className="text-sm text-primary hover:underline">
            {t.tasks.backToList}
          </Link>
        }
      />
      <Card className="max-w-3xl">
        <TaskForm
          action={createTaskAction}
          dictionary={t}
          submitLabel={t.common.save}
          managers={(data ?? []) as Pick<Profile, "id" | "full_name" | "email">[]}
          isAdmin={isAdmin}
          currentUserName={profile.full_name || profile.email}
        />
      </Card>
    </>
  );
}
