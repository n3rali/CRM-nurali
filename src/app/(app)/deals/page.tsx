import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { DealStatusBadge } from "@/components/ui/StatusBadge";
import { requireManager } from "@/lib/auth";
import { formatDate, formatMoney } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import { DEAL_STATUSES, type Customer, type Deal, type DealStatus } from "@/lib/types";
import { isValidUuid } from "@/lib/validation";

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; customer?: string }>;
}) {
  const { supabase } = await requireManager();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const params = await searchParams;
  const status = DEAL_STATUSES.includes(params.status as DealStatus)
    ? (params.status as DealStatus)
    : "";
  const customerId = isValidUuid(params.customer ?? "") ? params.customer! : "";

  const [customersResult, dealsResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name")
      .is("deleted_at", null)
      .order("full_name", { ascending: true }),
    (() => {
      let query = supabase
        .from("deals")
        .select(
          "id, title, amount, status, created_at, customers(full_name), profiles(full_name, email)",
        )
        .order("created_at", { ascending: false });
      if (status) query = query.eq("status", status);
      if (customerId) query = query.eq("customer_id", customerId);
      return query;
    })(),
  ]);

  const customers = (customersResult.data ?? []) as Pick<Customer, "id" | "full_name">[];
  const deals = (dealsResult.data ?? []) as unknown as Deal[];

  return (
    <>
      <PageHeader
        title={t.deals.title}
        description={t.deals.description}
        actions={
          <Link href="/deals/new" className={buttonStyles("primary")}>
            <Icon name="plus" className="h-4 w-4" />
            {t.deals.createTitle}
          </Link>
        }
      />

      <form className="panel mb-4 flex flex-wrap items-end gap-3 rounded-card p-4 md:p-5">
        <div className="w-full space-y-1.5 sm:w-52">
          <label htmlFor="status" className="text-[11px] font-bold uppercase tracking-[0.09em] text-muted">
            {t.deals.filterStatus}
          </label>
          <Select id="status" name="status" defaultValue={status}>
            <option value="">{t.common.all}</option>
            {DEAL_STATUSES.map((item) => (
              <option key={item} value={item}>
                {t.dealStatus[item]}
              </option>
            ))}
          </Select>
        </div>
        <div className="min-w-[220px] flex-1 space-y-1.5">
          <label htmlFor="customer" className="text-[11px] font-bold uppercase tracking-[0.09em] text-muted">
            {t.deals.filterCustomer}
          </label>
          <Select id="customer" name="customer" defaultValue={customerId}>
            <option value="">{t.common.all}</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.full_name}
              </option>
            ))}
          </Select>
        </div>
        <button type="submit" className={buttonStyles("primary")}>
          <Icon name="search" className="h-4 w-4" />
          {t.common.filter}
        </button>
        <Link href="/deals" className={buttonStyles("ghost")}>
          {t.common.reset}
        </Link>
      </form>

      {deals.length === 0 ? (
        <EmptyState
          title={t.deals.noDeals}
          description={t.deals.noDealsDescription}
          action={
            <Link href="/deals/new" className={buttonStyles("primary")}>
              {t.deals.createTitle}
            </Link>
          }
        />
      ) : (
        <div className="panel overflow-hidden rounded-card">
          <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-low/70 text-[11px] uppercase tracking-[0.09em] text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">{t.deals.name}</th>
                <th className="px-4 py-3 font-medium">{t.deals.customer}</th>
                <th className="px-4 py-3 font-medium">{t.deals.manager}</th>
                <th className="px-4 py-3 font-medium">{t.deals.amount}</th>
                <th className="px-4 py-3 font-medium">{t.deals.status}</th>
                <th className="px-4 py-3 font-medium">{t.common.createdAt}</th>
                <th className="px-4 py-3 font-medium">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {deals.map((deal) => (
                <tr key={deal.id} className="transition-colors hover:bg-surface-high/60">
                  <td className="px-4 py-3.5 font-medium text-foreground">{deal.title}</td>
                  <td className="px-4 py-3.5 text-muted">{deal.customers?.full_name ?? "—"}</td>
                  <td className="px-4 py-3.5 text-muted">
                    {deal.profiles?.full_name || deal.profiles?.email || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums text-foreground">
                    {formatMoney(Number(deal.amount))}
                  </td>
                  <td className="px-4 py-3.5">
                    <DealStatusBadge status={deal.status} dictionary={t} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                    {formatDate(deal.created_at, locale)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/deals/${deal.id}/edit`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      {t.common.edit}
                    </Link>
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
