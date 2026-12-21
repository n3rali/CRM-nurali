import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import { CUSTOMER_TYPES, type Customer, type CustomerType } from "@/lib/types";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { supabase } = await requireUser();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const type = CUSTOMER_TYPES.includes(params.type as CustomerType)
    ? (params.type as CustomerType)
    : "";

  let query = supabase
    .from("customers")
    .select("id, full_name, email, phone, type, created_at")
    .is("deleted_at", null)
    .order("full_name", { ascending: true });

  if (q) {
    const safe = q.replace(/[%_,()]/g, " ").trim();
    if (safe) {
      query = query.or(
        `full_name.ilike.%${safe}%,email.ilike.%${safe}%,phone.ilike.%${safe}%`,
      );
    }
  }

  if (type) query = query.eq("type", type);

  const { data } = await query;
  const customers = (data ?? []) as Customer[];

  return (
    <>
      <PageHeader
        title={t.customers.title}
        description={t.customers.description}
        actions={
          <Link href="/customers/new" className={buttonStyles("primary")}>
            {t.customers.createTitle}
          </Link>
        }
      />

      <form className="mb-4 flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-4">
        <div className="min-w-[220px] flex-1 space-y-1">
          <label htmlFor="q" className="text-sm font-medium text-foreground">
            {t.common.search}
          </label>
          <Input id="q" name="q" defaultValue={q} placeholder={t.customers.searchPlaceholder} />
        </div>
        <div className="w-full space-y-1 sm:w-48">
          <label htmlFor="type" className="text-sm font-medium text-foreground">
            {t.customers.filterType}
          </label>
          <Select id="type" name="type" defaultValue={type}>
            <option value="">{t.common.all}</option>
            {CUSTOMER_TYPES.map((item) => (
              <option key={item} value={item}>
                {t.customerType[item]}
              </option>
            ))}
          </Select>
        </div>
        <button type="submit" className={buttonStyles("primary")}>
          {t.common.search}
        </button>
        <Link href="/customers" className={buttonStyles("secondary")}>
          {t.common.filter}
        </Link>
      </form>

      {customers.length === 0 ? (
        <EmptyState
          title={t.customers.noCustomers}
          description={t.customers.noCustomersDescription}
          action={
            <Link href="/customers/new" className={buttonStyles("primary")}>
              {t.customers.createTitle}
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-background text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">{t.customers.name}</th>
                <th className="px-4 py-3 font-medium">{t.customers.type}</th>
                <th className="px-4 py-3 font-medium">{t.customers.email}</th>
                <th className="px-4 py-3 font-medium">{t.customers.phone}</th>
                <th className="px-4 py-3 font-medium">{t.common.createdAt}</th>
                <th className="px-4 py-3 font-medium">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-background/60">
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/customers/${customer.id}`} className="hover:text-primary">
                      {customer.full_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={customer.type === "company" ? "info" : "neutral"}>
                      {t.customerType[customer.type]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted">{customer.email || "—"}</td>
                  <td className="px-4 py-3 text-muted">{customer.phone || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-muted">
                    {formatDate(customer.created_at, locale)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link href={`/customers/${customer.id}`} className="text-primary hover:underline">
                        {t.common.details}
                      </Link>
                      <Link
                        href={`/customers/${customer.id}/edit`}
                        className="text-primary hover:underline"
                      >
                        {t.common.edit}
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
