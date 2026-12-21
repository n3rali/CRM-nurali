import { ActionForm, type FormAction } from "@/components/ui/ActionForm";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import type { Dictionary } from "@/lib/i18n";
import { CUSTOMER_TYPES, type Customer } from "@/lib/types";

export function CustomerForm({
  action,
  dictionary: t,
  submitLabel,
  customer,
}: {
  action: FormAction;
  dictionary: Dictionary;
  submitLabel: string;
  customer?: Customer;
}) {
  return (
    <ActionForm
      action={action}
      submitLabel={submitLabel}
      pendingLabel={t.common.saving}
      className="space-y-4"
    >
      {customer && <input type="hidden" name="id" value={customer.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t.customers.name} htmlFor="fullName">
          <Input
            id="fullName"
            name="fullName"
            defaultValue={customer?.full_name ?? ""}
            maxLength={200}
            required
          />
        </FormField>
        <FormField label={t.customers.type} htmlFor="type">
          <Select id="type" name="type" defaultValue={customer?.type ?? "individual"}>
            {CUSTOMER_TYPES.map((type) => (
              <option key={type} value={type}>
                {t.customerType[type]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label={t.customers.email} htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={customer?.email ?? ""}
          />
        </FormField>
        <FormField label={t.customers.phone} htmlFor="phone">
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={customer?.phone ?? ""}
            maxLength={50}
          />
        </FormField>
      </div>
      <FormField label={t.customers.notes} htmlFor="notes">
        <Textarea
          id="notes"
          name="notes"
          rows={4}
          maxLength={2000}
          defaultValue={customer?.notes ?? ""}
          placeholder={t.customers.notesPlaceholder}
        />
      </FormField>
    </ActionForm>
  );
}
