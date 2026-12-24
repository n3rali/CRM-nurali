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
import type { Dictionary } from "@/lib/i18n";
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
  new: "var(--chart-new)",
  in_progress: "var(--chart-progress)",
  negotiation: "var(--chart-negotiation)",
  completed: "var(--chart-completed)",
  cancelled: "var(--chart-cancelled)",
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
    <section className="panel rounded-card p-5 md:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold tracking-[-0.01em] text-foreground">{title}</h2>
          <p className="mt-1 text-xs font-medium text-muted">{subtitle}</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-surface-low text-primary">
          <Icon name={icon} className="h-4 w-4" />
        </span>
      </div>
      {children}
    </section>
  );
}

const tooltipStyle = {
  borderRadius: 16,
  border: "1px solid var(--border)",
  background: "var(--surface)",
  boxShadow: "0 22px 40px -24px rgba(21,31,24,0.45)",
  color: "var(--foreground)",
  fontSize: 12,
  padding: "10px 14px",
};

export function AnalyticsCharts({
  monthly,
  statusData,
  dictionary: t,
}: {
  monthly: MonthlySale[];
  statusData: StatusCount[];
  dictionary: Dictionary;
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
                <defs>
                  <linearGradient id="monthlyBars" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c9eb6c" />
                    <stop offset="100%" stopColor="#5aa15b" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 6" vertical={false} />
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
                  width={84}
                  tickFormatter={(value) => Number(value).toLocaleString("ru-RU")}
                />
                <Tooltip
                  cursor={{ fill: "var(--surface-low)" }}
                  contentStyle={tooltipStyle}
                  formatter={(value) => [
                    formatMoney(Number(value)),
                    t.analytics.salesByMonth,
                  ]}
                />
                <Bar
                  dataKey="total"
                  fill="url(#monthlyBars)"
                  radius={[10, 10, 4, 4]}
                  maxBarSize={22}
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
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 6" horizontal={false} />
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
                <Bar dataKey="count" radius={[0, 10, 10, 0]} maxBarSize={18}>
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
