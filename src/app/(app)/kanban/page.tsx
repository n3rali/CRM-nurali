import { KanbanBoard } from "@/components/kanban/KanbanBoard";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Deal } from "@/lib/types";

export default async function KanbanPage() {
  const { supabase, profile } = await requireUser();
  const locale = await getLocale();
  const t = getDictionary(locale);

  const { data } = await supabase
    .from("deals")
    .select(
      "id, title, amount, status, manager_id, customer_id, created_at, customers(full_name), profiles(full_name, email)",
    )
    .order("created_at", { ascending: false });

  const deals = (data ?? []) as unknown as Deal[];
  const boardKey = deals
    .map((deal) => `${deal.id}:${deal.status}:${deal.amount}`)
    .join("|");

  return (
    <>
      <PageHeader title={t.kanban.title} description={t.kanban.description} />
      <KanbanBoard
        key={boardKey}
        deals={deals}
        dictionary={t}
        canEdit={profile.role !== "employee"}
      />
    </>
  );
}
