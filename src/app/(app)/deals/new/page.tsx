import Link from "next/link";
import { DealForm } from "@/components/deals/DealForm";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { createDealAction } from "@/lib/actions/deals";
import { requireManager } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Customer, Profile } from "@/lib/types";

export default async function NewDealPage() {
  const { supabase, profile } = await requireManager();
  const t = getDictionary(await getLocale());
  const isAdmin = profile.role === "admin";

  const [customersResult, managersResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name")
      .is("deleted_at", null)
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
        title={t.deals.createTitle}
        actions={
          <Link href="/deals" className={buttonStyles("ghost")}>
            <Icon name="arrowLeft" className="h-4 w-4" />
            {t.deals.backToList}
          </Link>
        }
      />
      <Card className="max-w-3xl">
        <DealForm
          action={createDealAction}
          dictionary={t}
          submitLabel={t.common.save}
          customers={(customersResult.data ?? []) as Pick<Customer, "id" | "full_name">[]}
          managers={(managersResult.data ?? []) as Pick<Profile, "id" | "full_name" | "email">[]}
          isAdmin={isAdmin}
          currentUserName={profile.full_name || profile.email}
        />
      </Card>
    </>
  );
}
