export interface Holding {
  ticker: string;
  name: string;
  sector: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  previousClose: number;
  currency: string;
}

export interface HistoricalDataPoint {
  date: string;
  value: number;
}

export const holdings: Holding[] = [
  { ticker: "AAPL", name: "Apple Inc.", sector: "Technology", shares: 50, avgCost: 145.2, currentPrice: 213.49, previousClose: 210.11, currency: "USD" },
  { ticker: "MSFT", name: "Microsoft Corp.", sector: "Technology", shares: 30, avgCost: 280.5, currentPrice: 421.65, previousClose: 418.92, currency: "USD" },
  { ticker: "NVDA", name: "NVIDIA Corp.", sector: "Technology", shares: 20, avgCost: 420.0, currentPrice: 875.4, previousClose: 862.0, currency: "USD" },
  { ticker: "AMZN", name: "Amazon.com Inc.", sector: "Consumer Cyclical", shares: 25, avgCost: 135.0, currentPrice: 198.25, previousClose: 195.8, currency: "USD" },
  { ticker: "GOOGL", name: "Alphabet Inc.", sector: "Communication", shares: 15, avgCost: 125.0, currentPrice: 168.72, previousClose: 166.5, currency: "USD" },
  { ticker: "JPM", name: "JPMorgan Chase", sector: "Financials", shares: 40, avgCost: 155.0, currentPrice: 232.15, previousClose: 229.9, currency: "USD" },
  { ticker: "JNJ", name: "Johnson & Johnson", sector: "Healthcare", shares: 35, avgCost: 160.0, currentPrice: 152.3, previousClose: 153.1, currency: "USD" },
  { ticker: "V", name: "Visa Inc.", sector: "Financials", shares: 22, avgCost: 220.0, currentPrice: 298.44, previousClose: 295.2, currency: "USD" },
  { ticker: "XOM", name: "Exxon Mobil", sector: "Energy", shares: 45, avgCost: 95.0, currentPrice: 110.85, previousClose: 109.6, currency: "USD" },
  { ticker: "UNH", name: "UnitedHealth Group", sector: "Healthcare", shares: 10, avgCost: 490.0, currentPrice: 524.3, previousClose: 521.8, currency: "USD" },
];

function generateHistory(days: number): HistoricalDataPoint[] {
  const totalValue = holdings.reduce((sum, h) => sum + h.currentPrice * h.shares, 0);
  const points: HistoricalDataPoint[] = [];
  let value = totalValue * 0.72;
  const today = new Date(2026, 3, 9); // April 9, 2026

  for (let i = days; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    // Skip weekends
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const dailyChange = (Math.random() - 0.44) * 0.012;
    value = value * (1 + dailyChange);
    points.push({
      date: d.toISOString().split("T")[0],
      value: Math.round(value * 100) / 100,
    });
  }
  // Force last point to match current portfolio value
  if (points.length > 0) {
    points[points.length - 1].value = totalValue;
  }
  return points;
}

export const historicalData: Record<string, HistoricalDataPoint[]> = {
  "1W": generateHistory(7),
  "1M": generateHistory(30),
  "3M": generateHistory(90),
  "1Y": generateHistory(365),
  "ALL": generateHistory(730),
};

export const sectorColors: Record<string, string> = {
  Technology: "#6366f1",
  "Consumer Cyclical": "#f59e0b",
  Communication: "#10b981",
  Financials: "#3b82f6",
  Healthcare: "#ec4899",
  Energy: "#f97316",
};
