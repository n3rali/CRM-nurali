import Link from "next/link";
import { notFound } from "next/navigation";
import { DealForm } from "@/components/deals/DealForm";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import { ConfirmActionForm } from "@/components/ui/ConfirmActionForm";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { deleteDealAction, updateDealAction } from "@/lib/actions/deals";
import { requireManager } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Customer, Deal, Profile } from "@/lib/types";
import { isValidUuid } from "@/lib/validation";

export default async function EditDealPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase, profile } = await requireManager();
  const t = getDictionary(await getLocale());
  const { id } = await params;
  const isAdmin = profile.role === "admin";

  if (!isValidUuid(id)) notFound();

  const { data: dealData } = await supabase
    .from("deals")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!dealData) notFound();

  const [customersResult, managersResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name")
      .order("full_name", { ascending: true }),
    isAdmin
      ? supabase
          .from("profiles")
          .select("id, full_name, email")
          .eq("is_active", true)
          .order("full_name", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <>
      <PageHeader
        title={t.deals.editTitle}
        actions={
          <Link href="/deals" className={buttonStyles("ghost")}>
            <Icon name="arrowLeft" className="h-4 w-4" />
            {t.deals.backToList}
          </Link>
        }
      />
      <Card className="max-w-3xl">
        <DealForm
          action={updateDealAction}
          dictionary={t}
          submitLabel={t.common.save}
          customers={(customersResult.data ?? []) as Pick<Customer, "id" | "full_name">[]}
          managers={(managersResult.data ?? []) as Pick<Profile, "id" | "full_name" | "email">[]}
          isAdmin={isAdmin}
          currentUserName={profile.full_name || profile.email}
          deal={dealData as Deal}
        />
        <div className="mt-6 border-t border-border pt-4">
          {isAdmin && (
            <ConfirmActionForm
              action={deleteDealAction}
              confirmMessage={t.deals.deleteConfirm}
              submitLabel={t.common.delete}
              pendingLabel={t.common.loading}
              className="space-y-2"
            >
              <input type="hidden" name="id" value={dealData.id} />
            </ConfirmActionForm>
          )}
        </div>
      </Card>
    </>
  );
}
