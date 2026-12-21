import Link from "next/link";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { createCustomerAction } from "@/lib/actions/customers";
import { requireUser } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function NewCustomerPage() {
  await requireUser();
  const t = getDictionary(await getLocale());

  return (
    <>
      <PageHeader
        title={t.customers.createTitle}
        actions={
          <Link href="/customers" className="text-sm text-primary hover:underline">
            {t.customers.backToList}
          </Link>
        }
      />
      <Card className="max-w-2xl">
        <CustomerForm
          action={createCustomerAction}
          dictionary={t}
          submitLabel={t.common.save}
        />
      </Card>
    </>
  );
}
