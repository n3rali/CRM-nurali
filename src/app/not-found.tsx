import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function NotFound() {
  const t = getDictionary(await getLocale());

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 text-center shadow-sm">
        <p className="text-5xl font-semibold tracking-tight text-primary">404</p>
        <h1 className="mt-3 text-xl font-semibold text-foreground">
          {t.common.notFoundTitle}
        </h1>
        <p className="mt-2 text-sm text-muted">{t.common.notFoundDescription}</p>
        <Link href="/dashboard" className={buttonStyles("primary", "mt-5")}>
          {t.common.backToDashboard}
        </Link>
      </div>
    </div>
  );
}
