"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, type ButtonVariant } from "./Button";
import { initialActionState } from "@/lib/types";
import type { FormAction } from "./ActionForm";

function ConfirmButton({
  label,
  pendingLabel,
  variant,
  className,
}: {
  label: string;
  pendingLabel: string;
  variant: ButtonVariant;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending} className={className}>
      {pending ? pendingLabel : label}
    </Button>
  );
}

export function ConfirmActionForm({
  action,
  confirmMessage,
  submitLabel,
  pendingLabel,
  children,
  className = "",
  submitVariant = "danger",
  submitClassName = "",
}: {
  action: FormAction;
  confirmMessage: string;
  submitLabel: string;
  pendingLabel: string;
  children?: ReactNode;
  className?: string;
  submitVariant?: ButtonVariant;
  submitClassName?: string;
}) {
  const [state, formAction] = useActionState(action, initialActionState);

  return (
    <form
      action={formAction}
      className={className}
      onSubmit={(event) => {
        if (!window.confirm(confirmMessage)) event.preventDefault();
      }}
    >
      {children}
      <ConfirmButton
        label={submitLabel}
        pendingLabel={pendingLabel}
        variant={submitVariant}
        className={submitClassName}
      />
      {state.error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
