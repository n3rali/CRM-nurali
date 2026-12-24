import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ui/ActionForm";
import { Badge } from "@/components/ui/Badge";
import { buttonStyles } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmActionForm } from "@/components/ui/ConfirmActionForm";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormField } from "@/components/ui/FormField";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { StatCard } from "@/components/ui/StatCard";
import { DealStatusBadge } from "@/components/ui/StatusBadge";
import { Textarea } from "@/components/ui/Textarea";
import { addInteractionAction, deleteCustomerAction } from "@/lib/actions/customers";
import { requireManager } from "@/lib/auth";
import { formatDate, formatDateTime, formatMoney } from "@/lib/format";
import { getDictionary, getLocale } from "@/lib/i18n";
import {
  ACTIVE_DEAL_STATUSES,
  INTERACTION_TYPES,
  type Customer,
  type CustomerInteraction,
  type Deal,
} from "@/lib/types";
import { isValidUuid } from "@/lib/validation";

export default async function CustomerDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase, profile } = await requireManager();
  const locale = await getLocale();
  const t = getDictionary(locale);
  const isAdmin = profile.role === "admin";
  const { id } = await params;

  if (!isValidUuid(id)) notFound();

  const { data: customerData } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!customerData) notFound();

  const customer = customerData as Customer;

  const [dealsResult, interactionsResult] = await Promise.all([
    supabase
      .from("deals")
      .select("id, title, amount, status, created_at, profiles(full_name, email)")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("customer_interactions")
      .select("id, type, content, created_at, profiles(full_name, email)")
      .eq("customer_id", id)
      .order("created_at", { ascending: false }),
  ]);

  const deals = (dealsResult.data ?? []) as unknown as Deal[];
  const interactions = (interactionsResult.data ?? []) as unknown as CustomerInteraction[];
  const activeDealsValue = deals
    .filter((deal) => ACTIVE_DEAL_STATUSES.includes(deal.status))
    .reduce((sum, deal) => sum + Number(deal.amount), 0);

  return (
    <>
      <PageHeader
        title={customer.full_name}
        description={t.customers.detailsTitle}
        actions={
          <>
            <Link href={`/customers/${id}/edit`} className={buttonStyles("secondary")}>
              {t.common.edit}
            </Link>
            <Link href="/customers" className={buttonStyles("ghost")}>
              <Icon name="arrowLeft" className="h-4 w-4" />
              {t.customers.backToList}
            </Link>
          </>
        }
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <StatCard label={t.analytics.totalDeals} value={deals.length} icon="deals" />
        <StatCard
          label={t.analytics.activeDealsValue}
          value={formatMoney(activeDealsValue)}
          icon="analytics"
          tone="lime"
        />
        <StatCard
          label={t.customers.interactionsCount}
          value={interactions.length}
          icon="inbox"
        />
      </div>

      <div className="grid gap-4">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <dl className="grid flex-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-muted">{t.customers.type}</dt>
                <dd className="mt-1">
                  <Badge tone={customer.type === "company" ? "info" : "neutral"}>
                    {t.customerType[customer.type]}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-muted">{t.customers.email}</dt>
                <dd className="mt-1 font-medium">{customer.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">{t.customers.phone}</dt>
                <dd className="mt-1 font-medium">{customer.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-muted">{t.common.createdAt}</dt>
                <dd className="mt-1 font-medium">{formatDate(customer.created_at, locale)}</dd>
              </div>
            </dl>
            {isAdmin && (
              <ConfirmActionForm
                action={deleteCustomerAction}
                confirmMessage={t.customers.deleteConfirm}
                submitLabel={t.common.delete}
                pendingLabel={t.common.loading}
                submitVariant="danger"
              >
                <input type="hidden" name="id" value={customer.id} />
              </ConfirmActionForm>
            )}
          </div>
          {customer.notes && (
            <div className="mt-4 border-t border-border pt-4 text-sm">
              <p className="text-muted">{t.customers.notes}</p>
              <p className="mt-1 whitespace-pre-wrap">{customer.notes}</p>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-[15px] font-bold tracking-[-0.01em] text-foreground">
            {t.customers.dealsTitle}
          </h2>
          {deals.length === 0 ? (
            <EmptyState title={t.customers.noDeals} className="border-0 bg-surface-low/50 py-8" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="pb-3 pr-4 font-medium">{t.deals.name}</th>
                    <th className="pb-3 pr-4 font-medium">{t.deals.manager}</th>
                    <th className="pb-3 pr-4 font-medium">{t.deals.amount}</th>
                    <th className="pb-3 pr-4 font-medium">{t.deals.status}</th>
                    <th className="pb-3 font-medium">{t.common.createdAt}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {deals.map((deal) => (
                    <tr key={deal.id} className="transition-colors hover:bg-surface-high/60">
                      <td className="py-3.5 pr-4 font-medium">
                        <Link
                          href={`/deals/${deal.id}/edit`}
                          className="text-foreground transition-colors hover:text-primary"
                        >
                          {deal.title}
                        </Link>
                      </td>
                      <td className="py-3.5 pr-4 text-muted">
                        {deal.profiles?.full_name || deal.profiles?.email || "—"}
                      </td>
                      <td className="whitespace-nowrap py-3.5 pr-4 font-semibold tabular-nums">
                        {formatMoney(Number(deal.amount))}
                      </td>
                      <td className="py-3.5 pr-4">
                        <DealStatusBadge status={deal.status} dictionary={t} />
                      </td>
                      <td className="whitespace-nowrap py-3.5 text-muted">
                        {formatDate(deal.created_at, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-[15px] font-bold tracking-[-0.01em] text-foreground">
            {t.customers.interactionsTitle}
          </h2>
          <ActionForm
            action={addInteractionAction}
            submitLabel={t.customers.addInteraction}
            pendingLabel={t.common.saving}
            resetOnSuccess
            className="mb-6 space-y-3 rounded-[1.25rem] border border-border/80 bg-surface-low/70 p-4"
          >
            <input type="hidden" name="customerId" value={customer.id} />
            <div className="max-w-xs">
              <FormField label={t.customers.interactionType} htmlFor="interactionType">
                <Select id="interactionType" name="type" defaultValue="note">
                  {INTERACTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {t.interactionType[type]}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
            <FormField label={t.customers.interactionContent} htmlFor="content">
              <Textarea
                id="content"
                name="content"
                rows={3}
                maxLength={2000}
                placeholder={t.customers.interactionPlaceholder}
                required
              />
            </FormField>
          </ActionForm>

          {interactions.length === 0 ? (
            <EmptyState title={t.customers.noInteractions} className="border-0 bg-surface-low/50 py-8" />
          ) : (
            <ol className="space-y-5">
              {interactions.map((interaction) => (
                <li key={interaction.id} className="relative border-l-2 border-border pl-4">
                  <span
                    className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-primary ring-4 ring-accent-soft"
                    aria-hidden="true"
                  />
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge tone="info">{t.interactionType[interaction.type]}</Badge>
                    <span className="text-muted">
                      {formatDateTime(interaction.created_at, locale)}
                    </span>
                    <span className="text-muted">
                      · {interaction.profiles?.full_name || interaction.profiles?.email || "—"}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {interaction.content}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </>
  );
}
