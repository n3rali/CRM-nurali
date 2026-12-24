import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { requireManager } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import { CUSTOMER_TYPES, type Customer, type CustomerType } from "@/lib/types";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { supabase } = await requireManager();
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
            <Icon name="plus" className="h-4 w-4" />
            {t.customers.createTitle}
          </Link>
        }
      />

      <form className="panel mb-4 flex flex-wrap items-end gap-3 rounded-card p-4 md:p-5">
        <div className="min-w-[220px] flex-1 space-y-1.5">
          <label htmlFor="q" className="text-[11px] font-bold uppercase tracking-[0.09em] text-muted">
            {t.common.search}
          </label>
          <div className="relative">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <Input
              id="q"
              name="q"
              defaultValue={q}
              placeholder={t.customers.searchPlaceholder}
              className="pl-10"
            />
          </div>
        </div>
        <div className="w-full space-y-1.5 sm:w-48">
          <label htmlFor="type" className="text-[11px] font-bold uppercase tracking-[0.09em] text-muted">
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
          <Icon name="search" className="h-4 w-4" />
          {t.common.search}
        </button>
        <Link href="/customers" className={buttonStyles("ghost")}>
          {t.common.reset}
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
        <div className="panel overflow-hidden rounded-card">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-low/70 text-[11px] uppercase tracking-[0.09em] text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">{t.customers.name}</th>
                <th className="px-4 py-3 font-medium">{t.customers.type}</th>
                <th className="px-4 py-3 font-medium">{t.customers.email}</th>
                <th className="px-4 py-3 font-medium">{t.customers.phone}</th>
                <th className="px-4 py-3 font-medium">{t.common.createdAt}</th>
                <th className="px-4 py-3 font-medium">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {customers.map((customer) => (
                <tr key={customer.id} className="transition-colors hover:bg-surface-high/60">
                  <td className="px-4 py-3.5 font-medium">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="text-foreground transition-colors hover:text-primary"
                    >
                      {customer.full_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={customer.type === "company" ? "info" : "neutral"}>
                      {t.customerType[customer.type]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-muted">{customer.email || "—"}</td>
                  <td className="px-4 py-3.5 text-muted">{customer.phone || "—"}</td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                    {formatDate(customer.created_at, locale)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex items-center gap-3 text-sm font-medium">
                      <Link
                        href={`/customers/${customer.id}`}
                        className="text-primary hover:underline"
                      >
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
        </div>
      )}
    </>
  );
}
