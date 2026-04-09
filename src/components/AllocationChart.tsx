import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, type PieLabelRenderProps } from "recharts";
import { holdings, sectorColors } from "../data/portfolio";

function buildSectorData() {
  const map: Record<string, number> = {};
  for (const h of holdings) {
    map[h.sector] = (map[h.sector] ?? 0) + h.currentPrice * h.shares;
  }
  const total = Object.values(map).reduce((a, b) => a + b, 0);
  return Object.entries(map).map(([name, value]) => ({
    name,
    value,
    pct: ((value / total) * 100).toFixed(1),
  }));
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: { pct: string } }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const { name, value, payload: { pct } } = payload[0];
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-date">{name}</div>
      <div className="chart-tooltip-value">
        {new Intl.NumberFormat("it-IT", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value)}
      </div>
      <div className="chart-tooltip-change positive">{pct}%</div>
    </div>
  );
}

const renderCustomLabel = (props: PieLabelRenderProps & { pct?: string }) => {
  const { cx, cy, midAngle, innerRadius, outerRadius, pct } = props;
  if (cx === undefined || cy === undefined || midAngle === undefined || innerRadius === undefined || outerRadius === undefined) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  if (!pct || parseFloat(pct) < 6) return null;
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {pct}%
    </text>
  );
};

export default function AllocationChart() {
  const data = buildSectorData();

  return (
    <div className="chart-card">
      <div className="chart-card-header">
        <h2 className="chart-title">Allocazione Settori</h2>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={95}
            paddingAngle={2}
            dataKey="value"
            labelLine={false}
            label={renderCustomLabel}
          >
            {data.map((entry) => (
              <Cell
                key={entry.name}
                fill={sectorColors[entry.name] ?? "#94a3b8"}
                stroke="var(--surface)"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>{value}</span>
            )}
            iconType="circle"
            iconSize={8}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
