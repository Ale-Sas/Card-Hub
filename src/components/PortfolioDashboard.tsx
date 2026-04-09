import { DollarSign, TrendingUp, TrendingDown, BarChart2, Percent } from "lucide-react";
import MetricCard from "./MetricCard";
import PortfolioChart from "./PortfolioChart";
import AllocationChart from "./AllocationChart";
import HoldingsTable from "./HoldingsTable";
import { holdings } from "../data/portfolio";

function computeMetrics() {
  const totalValue = holdings.reduce((s, h) => s + h.currentPrice * h.shares, 0);
  const totalCost = holdings.reduce((s, h) => s + h.avgCost * h.shares, 0);
  const prevValue = holdings.reduce((s, h) => s + h.previousClose * h.shares, 0);

  const dayChange = totalValue - prevValue;
  const dayChangePct = (dayChange / prevValue) * 100;
  const totalReturn = totalValue - totalCost;
  const totalReturnPct = (totalReturn / totalCost) * 100;

  return { totalValue, dayChange, dayChangePct, totalReturn, totalReturnPct };
}

function fmt(v: number, decimals = 0) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "USD", minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v);
}

function sign(v: number) {
  return v >= 0 ? "+" : "";
}

export default function PortfolioDashboard() {
  const { totalValue, dayChange, dayChangePct, totalReturn, totalReturnPct } = computeMetrics();
  const dayPositive = dayChange >= 0;
  const totalPositive = totalReturn >= 0;

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Stock Portfolio</h1>
          <p className="dashboard-subtitle">Ultimo aggiornamento: 9 Apr 2026, 16:00 EST</p>
        </div>
        <div className={`header-pnl ${dayPositive ? "positive" : "negative"}`}>
          {dayPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
          <span>{sign(dayChange)}{fmt(dayChange)} oggi</span>
        </div>
      </header>

      {/* Metric cards */}
      <div className="metrics-grid">
        <MetricCard
          label="Valore Totale"
          value={fmt(totalValue)}
          icon={<DollarSign size={16} />}
        />
        <MetricCard
          label="Variazione Giorno"
          value={`${sign(dayChange)}${fmt(dayChange)}`}
          sub={`${sign(dayChangePct)}${dayChangePct.toFixed(2)}%`}
          positive={dayPositive}
          icon={dayPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        />
        <MetricCard
          label="Rendimento Totale"
          value={`${sign(totalReturn)}${fmt(totalReturn)}`}
          sub={`${sign(totalReturnPct)}${totalReturnPct.toFixed(2)}%`}
          positive={totalPositive}
          icon={<BarChart2 size={16} />}
        />
        <MetricCard
          label="Titoli in Portfolio"
          value={String(holdings.length)}
          sub={`${holdings.filter(h => h.currentPrice >= h.previousClose).length} in positivo oggi`}
          positive={null}
          icon={<Percent size={16} />}
        />
      </div>

      {/* Charts row */}
      <div className="charts-grid">
        <PortfolioChart />
        <AllocationChart />
      </div>

      {/* Holdings table */}
      <HoldingsTable />
    </div>
  );
}
