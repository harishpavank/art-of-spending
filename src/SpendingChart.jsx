import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

const BAR_COLOR = "#2a78d6";
const formatCurrency = (value) => `$${Number(value).toLocaleString()}`;

function SpendingChart({ transactions }) {
  const totals = {};
  transactions
    .filter(t => t.type === "expense")
    .forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });

  const data = Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="spending-chart">
      <h2>Spending by Category</h2>
      {data.length === 0 ? (
        <p className="chart-empty">No expenses yet.</p>
      ) : (
        <BarChart
          data={data}
          layout="vertical"
          responsive
          style={{ width: '100%', height: data.length * 40 + 40 }}
          margin={{ top: 4, right: 56, bottom: 4, left: 4 }}
          barCategoryGap={8}
        >
          <CartesianGrid horizontal={false} stroke="#eee" />
          <XAxis
            type="number"
            tickFormatter={formatCurrency}
            tick={{ fontSize: 12, fill: "#888" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="category"
            width="auto"
            tick={{ fontSize: 13, fill: "#333" }}
            axisLine={{ stroke: "#ccc" }}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => [formatCurrency(value), "Spent"]}
            cursor={{ fill: "rgba(0, 0, 0, 0.04)" }}
          />
          <Bar
            dataKey="amount"
            fill={BAR_COLOR}
            radius={[0, 4, 4, 0]}
            maxBarSize={24}
            label={{ position: 'right', formatter: formatCurrency, fontSize: 12, fill: "#333" }}
          />
        </BarChart>
      )}
    </div>
  );
}

export default SpendingChart
