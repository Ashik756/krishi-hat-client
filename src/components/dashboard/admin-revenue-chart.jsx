"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatNumber, formatTaka } from "@/lib/format";

const CATEGORY_COLORS = {
  Fruit: "#1F4D36",
  "Rice & Grain": "#2F6B4F",
  Fish: "#F2A516",
  "Honey & Dairy": "#D98E0B",
  Spice: "#6E9E83",
  Vegetable: "#A9C9B7",
};

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-md border border-border bg-white px-3 py-2 text-xs shadow-card">
      <p className="font-bold text-foreground">{item.category}</p>
      <p className="mt-1 font-semibold tabular-nums text-primary">{formatTaka(item.revenue)}</p>
      <p className="text-muted-foreground">
        {formatNumber(item.payments)} valid payment{item.payments === 1 ? "" : "s"}
      </p>
    </div>
  );
}

export function AdminRevenueChart({ data = [] }) {
  const chartData = data.map((row) => ({
    category: row.category,
    revenue: Number(row.revenue) || 0,
    payments: Number(row.payments) || 0,
  }));
  const total = chartData.reduce((sum, row) => sum + row.revenue, 0);

  if (total <= 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-md border border-dashed border-border bg-surface-low px-6 text-center">
        <p className="font-bold">No settled revenue yet</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Revenue by crop category will appear here once buyers complete their first pre-order
          payment.
        </p>
      </div>
    );
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 72, bottom: 4, left: 4 }}
          barCategoryGap={10}
        >
          <CartesianGrid horizontal={false} stroke="#ECE7DA" />
          <XAxis
            type="number"
            tickFormatter={(value) => `৳${formatNumber(value)}`}
            tick={{ fill: "#414943", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="category"
            width={88}
            tick={{ fill: "#1E2320", fontSize: 11, fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(31, 77, 54, 0.06)" }} />
          <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={22} isAnimationActive={false}>
            {chartData.map((row) => (
              <Cell
                key={row.category}
                fill={CATEGORY_COLORS[row.category] || "#1F4D36"}
              />
            ))}
            <LabelList
              dataKey="revenue"
              position="right"
              formatter={(value) => formatTaka(value)}
              style={{ fill: "#1E2320", fontSize: 11, fontWeight: 700 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
