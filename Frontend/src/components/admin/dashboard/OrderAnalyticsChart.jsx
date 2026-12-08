import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, RefreshCw } from "lucide-react";

const ORDER_PERIODS = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

const OrderTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="mb-1.5 text-xs font-semibold text-gray-500">{label}</p>
      <div className="space-y-1 text-xs">
        <p className="flex justify-between gap-4 font-semibold text-gray-900">
          <span>Total Orders:</span>
          <span>{row.totalOrders}</span>
        </p>
        <p className="flex justify-between gap-4 text-emerald-700">
          <span>Delivered:</span>
          <span className="font-semibold">{row.deliveredOrders}</span>
        </p>
        <p className="flex justify-between gap-4 text-orange-600">
          <span>Active:</span>
          <span className="font-semibold">{row.activeOrders}</span>
        </p>
        <p className="flex justify-between gap-4 text-amber-600">
          <span>Pending (Placed):</span>
          <span className="font-semibold">{row.pendingOrders}</span>
        </p>
        <p className="flex justify-between gap-4 text-rose-600">
          <span>Cancelled:</span>
          <span className="font-semibold">{row.cancelledOrders}</span>
        </p>
      </div>
    </div>
  );
};

const OrderAnalyticsChart = ({
  period,
  onPeriodChange,
  orderData,
  loading,
  error,
  onRetry,
}) => {
  const series = orderData?.data || [];

  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-50 p-1.5 text-orange-600">
              <BarChart3 size={16} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Order Analytics</h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Total, delivered, active, pending, and cancelled order volume
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-gray-100 p-1">
          {ORDER_PERIODS.map((item) => (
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
      </div>

      <div className="mt-6 h-72 w-full">
        {loading ? (
          <div className="flex h-full items-center justify-center rounded-xl bg-gray-50">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <RefreshCw size={18} className="animate-spin text-orange-600" />
              Loading order analytics...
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
            No order activity found for this period.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={series}
              margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={{ stroke: "#e2e8f0" }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<OrderTooltip />} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="totalOrders"
                name="Total"
                fill="#1e293b"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="deliveredOrders"
                name="Delivered"
                fill="#16a34a"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="activeOrders"
                name="Active"
                fill="#ea580c"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="pendingOrders"
                name="Pending"
                fill="#eab308"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="cancelledOrders"
                name="Cancelled"
                fill="#e11d48"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
};

export default OrderAnalyticsChart;
