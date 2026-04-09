interface MetricCardProps {
  label: string;
  value: string;
  sub?: string;
  positive?: boolean | null;
  icon: React.ReactNode;
}

export default function MetricCard({ label, value, sub, positive, icon }: MetricCardProps) {
  const subColor =
    positive === null || positive === undefined
      ? "var(--text-muted)"
      : positive
      ? "var(--green)"
      : "var(--red)";

  return (
    <div className="metric-card">
      <div className="metric-card-header">
        <span className="metric-label">{label}</span>
        <span className="metric-icon">{icon}</span>
      </div>
      <div className="metric-value">{value}</div>
      {sub && (
        <div className="metric-sub" style={{ color: subColor }}>
          {sub}
        </div>
      )}
    </div>
  );
}
