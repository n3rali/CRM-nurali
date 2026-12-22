"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { initialActionState, type ActionState } from "@/lib/types";

export type FormAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

function SubmitButton({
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

export function ActionForm({
  action,
  submitLabel,
  pendingLabel,
  children,
  className = "",
  submitVariant = "primary",
  submitSize = "md",
  submitClassName = "",
  resetOnSuccess = false,
}: {
  action: FormAction;
  submitLabel: string;
  pendingLabel: string;
  children: ReactNode;
  className?: string;
  submitVariant?: ButtonVariant;
  submitSize?: ButtonSize;
  submitClassName?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) {
      formRef.current?.reset();
    }
  }, [state, resetOnSuccess]);

  return (
    <form ref={formRef} action={formAction} className={className}>
      {children}
      {state.error && (
        <p
          role="alert"
          className="rounded-field bg-danger-container px-3.5 py-2.5 text-sm font-medium text-danger"
        >
          {state.error}
        </p>
      )}
      {state.ok && state.message && (
        <p
          role="status"
          className="rounded-field bg-success-container px-3.5 py-2.5 text-sm font-medium text-success"
        >
          {state.message}
        </p>
      )}
      <SubmitButton
        label={submitLabel}
        pendingLabel={pendingLabel}
        variant={submitVariant}
        size={submitSize}
        className={submitClassName}
      />
    </form>
  );
}
