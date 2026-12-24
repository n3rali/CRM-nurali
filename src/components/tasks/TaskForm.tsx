import { ActionForm, type FormAction } from "@/components/ui/ActionForm";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { toDateTimeLocal } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n";
import { TASK_PRIORITIES, type Customer, type Profile, type Task } from "@/lib/types";

export function TaskForm({
  action,
  dictionary: t,
  submitLabel,
  managers,
  customers,
  isAdmin,
  currentUserName,
  task,
}: {
  action: FormAction;
  dictionary: Dictionary;
  submitLabel: string;
  managers: Pick<Profile, "id" | "full_name" | "email">[];
  customers?: Pick<Customer, "id" | "full_name">[];
  isAdmin: boolean;
  currentUserName: string;
  task?: Task;
}) {
  return (
    <ActionForm
      action={action}
      submitLabel={submitLabel}
      pendingLabel={t.common.saving}
      className="space-y-4"
    >
      {task && <input type="hidden" name="id" value={task.id} />}
      <FormField label={t.tasks.name} htmlFor="title">
        <Input
          id="title"
          name="title"
          defaultValue={task?.title ?? ""}
          maxLength={200}
          placeholder={t.tasks.namePlaceholder}
          required
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label={t.tasks.priority} htmlFor="priority">
          <Select id="priority" name="priority" defaultValue={task?.priority ?? "medium"}>
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {t.priority[priority]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label={t.tasks.dueAt} htmlFor="dueAt">
          <Input
            id="dueAt"
            name="dueAt"
            type="datetime-local"
            defaultValue={toDateTimeLocal(task?.due_at)}
          />
        </FormField>
        {isAdmin ? (
          <FormField label={t.tasks.assignee} htmlFor="assigneeId">
            <Select
              id="assigneeId"
              name="assigneeId"
              defaultValue={task?.assignee_id ?? ""}
              required
            >
              <option value="" disabled>
                {t.tasks.selectAssignee}
              </option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.full_name || manager.email}
                </option>
              ))}
            </Select>
          </FormField>
        ) : (
          <FormField label={t.tasks.assignee} htmlFor="assigneeReadOnly">
            <Input id="assigneeReadOnly" value={currentUserName} readOnly disabled />
          </FormField>
        )}
        {customers && (
          <FormField label={t.tasks.customer} htmlFor="customerId">
            <Select id="customerId" name="customerId" defaultValue={task?.customer_id ?? ""}>
              <option value="">{t.tasks.noCustomer}</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.full_name}
                </option>
              ))}
            </Select>
          </FormField>
        )}
        {task && (
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-foreground">
            <input
              type="checkbox"
              name="isCompleted"
              defaultChecked={task.is_completed}
              className="h-4 w-4 rounded border-border accent-primary"
            />
            {t.tasks.completed}
          </label>
        )}
      </div>
      <FormField label={t.tasks.notes} htmlFor="description">
        <Textarea
          id="description"
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={task?.description ?? ""}
          placeholder={t.tasks.notesPlaceholder}
        />
      </FormField>
    </ActionForm>
  );
}
