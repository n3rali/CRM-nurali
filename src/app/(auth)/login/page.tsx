import Link from "next/link";
import { ActionForm } from "@/components/ui/ActionForm";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { loginAction } from "@/lib/actions/auth";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string; error?: string }>;
}) {
  const t = getDictionary(await getLocale());
  const params = await searchParams;
  const notice =
    params.reset === "success"
      ? t.auth.passwordUpdated
      : params.error === "inactive"
        ? t.auth.inactiveAccount
        : params.error
          ? t.auth.loginError
          : null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[1.75rem] font-semibold tracking-[-0.03em] text-foreground">{t.auth.login}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{t.auth.loginDescription}</p>
      </div>
      {notice && (
        <p
          role={params.error ? "alert" : "status"}
          className={`rounded-field px-3.5 py-2.5 text-sm font-medium ${
            params.error
              ? "bg-danger-container text-danger"
              : "bg-success-container text-success"
          }`}
        >
          {notice}
        </p>
      )}
      <ActionForm
        action={loginAction}
        submitLabel={t.auth.login}
        pendingLabel={t.common.loading}
        submitClassName="w-full"
        className="space-y-4"
      >
        <input type="hidden" name="next" value={params.next ?? ""} />
        <FormField label={t.auth.email} htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </FormField>
        <FormField label={t.auth.password} htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </FormField>
      </ActionForm>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href="/forgot-password" className="font-medium text-primary hover:underline">
          {t.auth.forgotPassword}
        </Link>
        <Link href="/register" className="font-medium text-primary hover:underline">
          {t.auth.noAccount} {t.auth.register}
        </Link>
      </div>
    </div>
  );
}
