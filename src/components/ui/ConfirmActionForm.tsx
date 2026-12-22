"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { initialActionState } from "@/lib/types";
import type { FormAction } from "./ActionForm";

function ConfirmButton({
  label,
  pendingLabel,
  variant,
  size,
  className,
}: {
  label: string;
  pendingLabel: string;
  variant: ButtonVariant;
  size: ButtonSize;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} disabled={pending} className={className}>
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
  submitSize = "md",
  submitClassName = "",
}: {
  action: FormAction;
  confirmMessage: string;
  submitLabel: string;
  pendingLabel: string;
  children?: ReactNode;
  className?: string;
  submitVariant?: ButtonVariant;
  submitSize?: ButtonSize;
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
        size={submitSize}
        className={submitClassName}
      />
      {state.error && (
        <p
          role="alert"
          className="mt-1 rounded-field bg-danger-container px-3 py-2 text-xs font-medium text-danger"
        >
          {state.error}
        </p>
      )}
    </form>
  );
}
