import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { updateCustomerAction } from "@/lib/actions/customers";
import { requireManager } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Customer } from "@/lib/types";
import { isValidUuid } from "@/lib/validation";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase } = await requireManager();
  const t = getDictionary(await getLocale());
  const { id } = await params;

  if (!isValidUuid(id)) notFound();

  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!data) notFound();

  return (
    <>
      <PageHeader
        title={t.customers.editTitle}
        actions={
          <Link href={`/customers/${id}`} className={buttonStyles("ghost")}>
            <Icon name="arrowLeft" className="h-4 w-4" />
            {t.customers.backToList}
          </Link>
        }
      />
      <Card className="max-w-2xl">
        <CustomerForm
          action={updateCustomerAction}
          dictionary={t}
          submitLabel={t.common.save}
          customer={data as Customer}
        />
      </Card>
    </>
  );
}
