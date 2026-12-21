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
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-foreground">{t.auth.login}</h1>
        <p className="mt-1 text-sm text-muted">{t.auth.loginDescription}</p>
      </div>
      {notice && (
        <p
          role={params.error ? "alert" : "status"}
          className={`rounded-lg border px-3 py-2 text-sm ${
            params.error
              ? "border-danger/30 bg-red-50 text-danger"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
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
        className="space-y-3"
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
        <Link href="/forgot-password" className="text-primary hover:underline">
          {t.auth.forgotPassword}
        </Link>
        <Link href="/register" className="text-primary hover:underline">
          {t.auth.noAccount} {t.auth.register}
        </Link>
      </div>
    </div>
  );
}
