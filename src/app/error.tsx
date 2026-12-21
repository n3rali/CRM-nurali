"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { kk } from "@/lib/i18n/dictionaries/kk";
import { ru } from "@/lib/i18n/dictionaries/ru";

const dictionaries = { kk, ru };

function subscribe() {
  return () => {};
}

function getSnapshot(): "kk" | "ru" {
  return document.cookie.split("; ").includes("locale=ru") ? "ru" : "kk";
}

function getServerSnapshot(): "kk" | "ru" {
  return "kk";
}

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const t = dictionaries[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 text-center shadow-sm">
        <h1 className="text-xl font-semibold text-foreground">
          {t.common.errorTitle}
        </h1>
        <p className="mt-2 text-sm text-muted">{t.common.errorDescription}</p>
        <Button onClick={reset} className="mt-4">
          {t.common.retry}
        </Button>
      </div>
    </div>
  );
}
