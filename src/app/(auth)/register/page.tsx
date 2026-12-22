import Link from "next/link";
import { ActionForm } from "@/components/ui/ActionForm";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { registerAction } from "@/lib/actions/auth";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function RegisterPage() {
  const t = getDictionary(await getLocale());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em] text-foreground">{t.auth.register}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.auth.registerDescription}</p>
      </div>
      <ActionForm
        action={registerAction}
        submitLabel={t.auth.register}
        pendingLabel={t.common.loading}
        submitClassName="w-full"
        className="space-y-4"
      >
        <FormField label={t.auth.fullName} htmlFor="fullName">
          <Input id="fullName" name="fullName" autoComplete="name" required />
        </FormField>
        <FormField label={t.auth.email} htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </FormField>
        <FormField label={t.auth.password} htmlFor="password" hint={t.auth.passwordMin}>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </FormField>
      </ActionForm>
      <p className="text-sm text-muted">
        {t.auth.haveAccount}{" "}
        <Link href="/login" className="font-medium text-primary hover:underline">
          {t.auth.login}
        </Link>
      </p>
    </div>
  );
}
