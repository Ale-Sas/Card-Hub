import { useState } from "react";
import { TrendingUp, TrendingDown, ArrowUpDown } from "lucide-react";
import { holdings, type Holding } from "../data/portfolio";

type SortKey = "ticker" | "marketValue" | "dayChange" | "totalReturn" | "weight";
type SortDir = "asc" | "desc";

function fmt(v: number, decimals = 2) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(v);
}

function pct(v: number) {
  return `${v >= 0 ? "+" : ""}${v.toFixed(2)}%`;
}

function computeRow(h: Holding, totalValue: number) {
  const marketValue = h.currentPrice * h.shares;
  const costBasis = h.avgCost * h.shares;
  const dayChange = (h.currentPrice - h.previousClose) * h.shares;
  const dayChangePct = ((h.currentPrice - h.previousClose) / h.previousClose) * 100;
  const totalReturn = marketValue - costBasis;
  const totalReturnPct = ((marketValue - costBasis) / costBasis) * 100;
  const weight = (marketValue / totalValue) * 100;
  return { ...h, marketValue, costBasis, dayChange, dayChangePct, totalReturn, totalReturnPct, weight };
}

export default function HoldingsTable() {
  const [sortKey, setSortKey] = useState<SortKey>("marketValue");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const totalValue = holdings.reduce((s, h) => s + h.currentPrice * h.shares, 0);
  const rows = holdings.map((h) => computeRow(h, totalValue));

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sorted = [...rows].sort((a, b) => {
    if (sortKey === "ticker") {
      return sortDir === "asc" ? a.ticker.localeCompare(b.ticker) : b.ticker.localeCompare(a.ticker);
    }
    const aVal = a[sortKey as keyof typeof a] as number;
    const bVal = b[sortKey as keyof typeof b] as number;
    return sortDir === "asc" ? aVal - bVal : bVal - aVal;
  });

  function SortIcon({ k }: { k: SortKey }) {
    return (
      <ArrowUpDown
        size={12}
        style={{ marginLeft: 4, opacity: sortKey === k ? 1 : 0.35, display: "inline-block", verticalAlign: "middle" }}
      />
    );
  }

  return (
    <div className="chart-card holdings-card">
      <div className="chart-card-header">
        <h2 className="chart-title">Posizioni</h2>
        <span className="holdings-count">{rows.length} titoli</span>
      </div>
      <div className="table-wrapper">
        <table className="holdings-table">
          <thead>
            <tr>
              <th className="sortable" onClick={() => handleSort("ticker")}>
                Titolo <SortIcon k="ticker" />
              </th>
              <th>Settore</th>
              <th className="num">Quantità</th>
              <th className="num">Prezzo</th>
              <th className="num sortable" onClick={() => handleSort("dayChange")}>
                Var. Giorno <SortIcon k="dayChange" />
              </th>
              <th className="num sortable" onClick={() => handleSort("marketValue")}>
                Valore <SortIcon k="marketValue" />
              </th>
              <th className="num sortable" onClick={() => handleSort("totalReturn")}>
                P&amp;L Tot. <SortIcon k="totalReturn" />
              </th>
              <th className="num sortable" onClick={() => handleSort("weight")}>
                Peso <SortIcon k="weight" />
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => (
              <tr key={row.ticker}>
                <td>
                  <div className="ticker-cell">
                    <span className="ticker-badge">{row.ticker}</span>
                    <span className="ticker-name">{row.name}</span>
                  </div>
                </td>
                <td>
                  <span className="sector-pill">{row.sector}</span>
                </td>
                <td className="num">{row.shares}</td>
                <td className="num">{fmt(row.currentPrice)}</td>
                <td className={`num ${row.dayChange >= 0 ? "positive" : "negative"}`}>
                  <span className="change-cell">
                    {row.dayChange >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                    {pct(row.dayChangePct)}
                  </span>
                  <span className="change-abs">{fmt(row.dayChange)}</span>
                </td>
                <td className="num bold">{fmt(row.marketValue, 0)}</td>
                <td className={`num ${row.totalReturn >= 0 ? "positive" : "negative"}`}>
                  <span className="change-cell">
                    {pct(row.totalReturnPct)}
                  </span>
                  <span className="change-abs">{fmt(row.totalReturn, 0)}</span>
                </td>
                <td className="num">
                  <div className="weight-bar-container">
                    <span className="weight-label">{row.weight.toFixed(1)}%</span>
                    <div className="weight-bar-track">
                      <div className="weight-bar-fill" style={{ width: `${row.weight}%` }} />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
