import Link from "next/link";
import { notFound } from "next/navigation";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { updateCustomerAction } from "@/lib/actions/customers";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";
import type { Customer } from "@/lib/types";
import { isValidUuid } from "@/lib/validation";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase } = await requireUser();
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
          <Link href={`/customers/${id}`} className="text-sm text-primary hover:underline">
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
