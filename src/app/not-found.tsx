import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function NotFound() {
  const t = getDictionary(await getLocale());

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="glass-panel w-full max-w-md rounded-card p-8 text-center">
        <p className="text-6xl font-semibold tracking-tight text-primary">404</p>
        <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
          {t.common.notFoundTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.common.notFoundDescription}</p>
        <Link href="/dashboard" className={buttonStyles("primary", "mt-5")}>
          {t.common.backToDashboard}
        </Link>
      </div>
    </div>
  );
}
