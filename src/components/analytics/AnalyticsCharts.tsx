"use client";

import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Icon } from "@/components/ui/Icon";
import { formatMoney } from "@/lib/format";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { DealStatus } from "@/lib/types";

export interface MonthlySale {
  key: string;
  label: string;
  total: number;
  count: number;
}

export interface StatusCount {
  status: DealStatus;
  label: string;
  count: number;
}

const statusColors: Record<DealStatus, string> = {
  new: "var(--info)",
  in_progress: "var(--warning)",
  negotiation: "var(--violet)",
  completed: "var(--success)",
  cancelled: "var(--danger)",
};

function ChartCard({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle: string;
  icon: "analytics" | "deals";
  children: ReactNode;
}) {
  return (
    <section className="glass-panel rounded-card p-5 md:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">{title}</h2>
          <p className="mt-1 text-xs text-muted">{subtitle}</p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/65 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(9,54,60,0.07)]">
          <Icon name={icon} className="h-5 w-5" />
        </span>
      </div>
      {children}
    </section>
  );
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--surface)",
  boxShadow: "0 8px 24px rgba(21,33,31,0.12)",
  fontSize: 12,
  padding: "8px 12px",
};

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
      <ChartCard
        title={t.analytics.salesByMonth}
        subtitle={t.analytics.salesByMonthHint}
        icon="analytics"
      >
        {monthly.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">{t.analytics.noData}</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthly}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                accessibilityLayer
              >
                <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "var(--muted)" }}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "var(--muted)" }}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  tickFormatter={(value) => Number(value).toLocaleString("ru-RU")}
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-low)" }}
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    formatMoney(Number(value), locale),
                    t.analytics.salesByMonth,
                  ]}
                />
                <Bar
                  dataKey="total"
                  fill="var(--primary)"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>

      <ChartCard
        title={t.analytics.dealsByStatus}
        subtitle={t.analytics.dealsByStatusHint}
        icon="deals"
      >
        {statusData.every((item) => item.count === 0) ? (
          <p className="py-16 text-center text-sm text-muted">{t.analytics.noData}</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
                accessibilityLayer
              >
                <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "var(--muted)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={110}
                  tick={{ fontSize: 12, fill: "var(--foreground)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-low)" }}
                  contentStyle={tooltipStyle}
                  formatter={(value) => [value, t.analytics.dealsCount]}
                />
                <Bar dataKey="count" radius={[0, 8, 8, 0]} maxBarSize={28}>
                  {statusData.map((item) => (
                    <Cell key={item.status} fill={statusColors[item.status]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>
    </div>
  );
}
