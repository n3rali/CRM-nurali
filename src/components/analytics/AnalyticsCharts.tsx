"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";

export interface MonthlySale {
  key: string;
  label: string;
  total: number;
  count: number;
}

export interface StatusCount {
  label: string;
  count: number;
}

export function AnalyticsCharts({
  monthly,
  statusData,
  dictionary: t,
  locale,
}: {
  monthly: MonthlySale[];
  statusData: StatusCount[];
  dictionary: Dictionary;
  locale: Locale;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
        <h2 className="mb-4 font-semibold text-foreground">{t.analytics.salesByMonth}</h2>
        {monthly.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">{t.analytics.noData}</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="var(--muted)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--muted)" width={70} />
                <Tooltip
                  formatter={(value) => formatMoney(Number(value), locale)}
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "var(--border)",
                    background: "var(--surface)",
                  }}
                />
                <Bar dataKey="total" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-border bg-surface p-4 shadow-sm">
        <h2 className="mb-4 font-semibold text-foreground">{t.analytics.dealsByStatus}</h2>
        {statusData.every((item) => item.count === 0) ? (
          <p className="py-16 text-center text-sm text-muted">{t.analytics.noData}</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusData}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} stroke="var(--muted)" />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={130}
                  tick={{ fontSize: 11 }}
                  stroke="var(--muted)"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "var(--border)",
                    background: "var(--surface)",
                  }}
                />
                <Bar dataKey="count" fill="var(--primary)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
