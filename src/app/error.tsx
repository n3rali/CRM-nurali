"use client";

import { useEffect, useSyncExternalStore } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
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
      <div className="w-full max-w-md rounded-card bg-surface p-8 text-center">
        <BrandMark className="mx-auto h-12 w-12" />
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-foreground">
          {t.common.errorTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.common.errorDescription}</p>
        <Button onClick={reset} className="mt-5">
          {t.common.retry}
        </Button>
      </div>
    </div>
  );
}
