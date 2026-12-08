import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { IndianRupee, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";

const PERIODS = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-semibold text-gray-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-gray-900">
        ₹{Number(item.revenue || 0).toLocaleString("en-IN")}
      </p>
      <p className="text-xs text-gray-500">
        {item.orders || 0} delivered {item.orders === 1 ? "order" : "orders"}
      </p>
    </div>
  );
};

const RevenueAnalyticsChart = ({
  period,
  onPeriodChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onResetDates,
  revenueData,
  loading,
  error,
  onRetry,
}) => {
  const series = revenueData?.data || [];
  const totalRevenue = revenueData?.totalRevenue || 0;
  const trend = revenueData?.trend;

  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-50 p-1.5 text-orange-600">
              <IndianRupee size={16} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">
              Revenue Analytics
            </h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Delivered order revenue across selected timeframe
          </p>

          {!loading && !error && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold text-gray-900">
                ₹{Number(totalRevenue).toLocaleString("en-IN")}
              </span>
              {trend?.hasBaseline && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    trend.direction === "up"
                      ? "bg-emerald-50 text-emerald-700"
                      : trend.direction === "down"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {trend.direction === "up" ? (
                    <TrendingUp size={12} />
                  ) : trend.direction === "down" ? (
                    <TrendingDown size={12} />
                  ) : null}
                  {trend.percent > 0 ? `+${trend.percent}%` : `${trend.percent}%`}{" "}
                  vs previous period
                </span>
              )}
            </div>
          )}
        </div>

        {/* Period & Date Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-gray-100 p-1">
            {PERIODS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onPeriodChange(item.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  period === item.id
                    ? "bg-white text-orange-600 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              aria-label="Revenue start date"
              className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-500"
            />
            <span className="text-xs text-gray-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              aria-label="Revenue end date"
              className="rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-500"
            />
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={onResetDates}
                className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-200"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="mt-6 h-72 w-full">
        {loading ? (
          <div className="flex h-full items-center justify-center rounded-xl bg-gray-50">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <RefreshCw size={18} className="animate-spin text-orange-600" />
              Loading revenue chart...
            </div>
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-red-100 bg-red-50/50 p-4 text-center">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
            >
              Retry
            </button>
          </div>
        ) : series.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-500">
            No revenue records found for this range.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={series}
              margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ea580c" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ea580c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#e2e8f0" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
              />
              <Tooltip content={<RevenueTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#ea580c"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#revenueFill)"
                activeDot={{ r: 5, fill: "#ea580c", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
};

export default RevenueAnalyticsChart;
