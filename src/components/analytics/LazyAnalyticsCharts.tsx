"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { AnalyticsCharts } from "./AnalyticsCharts";

const Charts = dynamic(
  () => import("./AnalyticsCharts").then((module) => module.AnalyticsCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-4 xl:grid-cols-2" aria-hidden="true">
        {[0, 1].map((index) => (
          <div key={index} className="panel rounded-card p-5 md:p-6">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="h-4 w-36 rounded-full bg-surface-high" />
                <div className="h-3 w-48 rounded-full bg-surface-low" />
              </div>
              <div className="h-9 w-9 shrink-0 rounded-full bg-surface-low" />
            </div>
            <div className="h-72 w-full animate-pulse rounded-2xl bg-surface-low" />
          </div>
        ))}
      </div>
    ),
  },
);

export function LazyAnalyticsCharts(
  props: ComponentProps<typeof AnalyticsCharts>,
) {
  return <Charts {...props} />;
}
