import Link from "next/link";
import { CustomerForm } from "@/components/customers/CustomerForm";
import { Card } from "@/components/ui/Card";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { createCustomerAction } from "@/lib/actions/customers";
import { requireManager } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function NewCustomerPage() {
  await requireManager();
  const t = getDictionary(await getLocale());

  return (
    <>
      <PageHeader
        title={t.customers.createTitle}
        actions={
          <Link href="/customers" className={buttonStyles("ghost")}>
            <Icon name="arrowLeft" className="h-4 w-4" />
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
