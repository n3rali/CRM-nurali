import Link from "next/link";
import { ActionForm } from "@/components/ui/ActionForm";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { updatePasswordAction } from "@/lib/actions/auth";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function ResetPasswordPage() {
  const t = getDictionary(await getLocale());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em] text-foreground">
          {t.auth.resetPassword}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.auth.resetDescription}</p>
      </div>
      <ActionForm
        action={updatePasswordAction}
        submitLabel={t.auth.savePassword}
        pendingLabel={t.common.loading}
        submitClassName="w-full"
        className="space-y-4"
      >
        <FormField label={t.auth.password} htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </FormField>
        <FormField label={t.auth.confirmPassword} htmlFor="confirmPassword">
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </FormField>
      </ActionForm>
      <Link href="/login" className="inline-block text-sm font-medium text-primary hover:underline">
        {t.auth.backToLogin}
      </Link>
    </div>
  );
}
