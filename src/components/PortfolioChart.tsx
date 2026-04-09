import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { historicalData, type HistoricalDataPoint } from "../data/portfolio";

const RANGES = ["1W", "1M", "3M", "1Y", "ALL"] as const;
type Range = (typeof RANGES)[number];

function formatDate(dateStr: string, range: Range) {
  const d = new Date(dateStr);
  if (range === "1W") return d.toLocaleDateString("it-IT", { weekday: "short", day: "numeric" });
  if (range === "1M") return d.toLocaleDateString("it-IT", { day: "numeric", month: "short" });
  return d.toLocaleDateString("it-IT", { month: "short", year: "2-digit" });
}

function formatCurrency(v: number) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  range: Range;
  baseValue: number;
}

function CustomTooltip({ active, payload, label, range, baseValue }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const change = val - baseValue;
  const pct = (change / baseValue) * 100;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-date">{label ? formatDate(label, range) : ""}</div>
      <div className="chart-tooltip-value">{formatCurrency(val)}</div>
      <div className={`chart-tooltip-change ${change >= 0 ? "positive" : "negative"}`}>
        {change >= 0 ? "+" : ""}{formatCurrency(change)} ({pct >= 0 ? "+" : ""}{pct.toFixed(2)}%)
      </div>
    </div>
  );
}

export default function PortfolioChart() {
  const [range, setRange] = useState<Range>("1M");
  const data: HistoricalDataPoint[] = historicalData[range];
  const baseValue = data[0]?.value ?? 0;
  const lastValue = data[data.length - 1]?.value ?? 0;
  const isPositive = lastValue >= baseValue;

  const gradientId = isPositive ? "greenGradient" : "redGradient";
  const strokeColor = isPositive ? "var(--green)" : "var(--red)";

  // Thin out data points for display
  const maxPoints = 60;
  const step = Math.ceil(data.length / maxPoints);
  const displayData = data.filter((_, i) => i % step === 0 || i === data.length - 1);

  const minVal = Math.min(...displayData.map((d) => d.value)) * 0.995;
  const maxVal = Math.max(...displayData.map((d) => d.value)) * 1.005;

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <h2 className="chart-title">Andamento Portfolio</h2>
        <div className="range-selector">
          {RANGES.map((r) => (
            <button
              key={r}
              className={`range-btn ${range === r ? "active" : ""}`}
              onClick={() => setRange(r)}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={displayData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => formatDate(v, range)}
            tick={{ fill: "var(--text-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            domain={[minVal, maxVal]}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fill: "var(--text-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<CustomTooltip range={range} baseValue={baseValue} />} />
          <Area
            type="monotone"
            dataKey="value"
            stroke={strokeColor}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, fill: strokeColor }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
