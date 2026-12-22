import { ActionForm, type FormAction } from "@/components/ui/ActionForm";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import type { Dictionary } from "@/lib/i18n";
import { DEAL_STATUSES, type Customer, type Deal, type Profile } from "@/lib/types";

export function DealForm({
  action,
  dictionary: t,
  submitLabel,
  customers,
  managers,
  isAdmin,
  currentUserName,
  deal,
}: {
  action: FormAction;
  dictionary: Dictionary;
  submitLabel: string;
  customers: Pick<Customer, "id" | "full_name">[];
  managers: Pick<Profile, "id" | "full_name" | "email">[];
  isAdmin: boolean;
  currentUserName: string;
  deal?: Deal;
}) {
  return (
    <ActionForm
      action={action}
      submitLabel={submitLabel}
      pendingLabel={t.common.saving}
      className="space-y-4"
    >
      {deal && <input type="hidden" name="id" value={deal.id} />}
      <FormField label={t.deals.name} htmlFor="title">
        <Input
          id="title"
          name="title"
          defaultValue={deal?.title ?? ""}
          maxLength={200}
          placeholder={t.deals.namePlaceholder}
          required
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t.deals.customer} htmlFor="customerId">
          <Select
            id="customerId"
            name="customerId"
            defaultValue={deal?.customer_id ?? ""}
            required
          >
            <option value="" disabled>
              {t.deals.selectCustomer}
            </option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.full_name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label={t.deals.amount} htmlFor="amount">
          <Input
            id="amount"
            name="amount"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            defaultValue={deal ? String(deal.amount) : ""}
            required
          />
        </FormField>
        <FormField label={t.deals.status} htmlFor="status">
          <Select id="status" name="status" defaultValue={deal?.status ?? "new"}>
            {DEAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t.dealStatus[status]}
              </option>
            ))}
          </Select>
        </FormField>
        {isAdmin ? (
          <FormField label={t.deals.manager} htmlFor="managerId">
            <Select
              id="managerId"
              name="managerId"
              defaultValue={deal?.manager_id ?? ""}
              required
            >
              <option value="" disabled>
                {t.deals.selectManager}
              </option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.full_name || manager.email}
                </option>
              ))}
            </Select>
          </FormField>
        ) : (
          <FormField label={t.deals.manager} htmlFor="managerReadOnly">
            <Input id="managerReadOnly" value={currentUserName} readOnly disabled />
          </FormField>
        )}
      </div>
      <FormField label={t.deals.notes} htmlFor="description">
        <Textarea
          id="description"
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={deal?.description ?? ""}
          placeholder={t.deals.notesPlaceholder}
        />
      </FormField>
    </ActionForm>
  );
}
