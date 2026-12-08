import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieChartIcon, RefreshCw } from "lucide-react";

const STATUS_COLORS = {
  Placed: "#3b82f6",
  Confirmed: "#6366f1",
  Preparing: "#eab308",
  "Ready for Pickup": "#0ea5e9",
  "Out for Delivery": "#ea580c",
  Delivered: "#16a34a",
  Cancelled: "#e11d48",
};

const StatusTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-gray-900">{item.status}</p>
      <p className="mt-0.5 text-gray-600">
        {item.count} orders ({item.percentage}%)
      </p>
    </div>
  );
};

const OrderStatusChart = ({ statusData, loading, error, onRetry }) => {
  const distribution = statusData?.distribution || [];
  const totalOrders = statusData?.totalOrders || 0;
  const nonZero = distribution.filter((item) => item.count > 0);

  return (
    <section className="flex flex-col rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-50 p-1.5 text-orange-600">
              <PieChartIcon size={16} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">
              Order Status Distribution
            </h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Breakdown across all order lifecycle stages
          </p>
        </div>
        {!loading && !error && (
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-700">
            {totalOrders} Total
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-6 flex h-64 items-center justify-center rounded-xl bg-gray-50">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <RefreshCw size={18} className="animate-spin text-orange-600" />
            Loading status chart...
          </div>
        </div>
      ) : error ? (
        <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-xl border border-red-100 bg-red-50/50 p-4 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      ) : totalOrders === 0 ? (
        <div className="mt-6 flex h-64 items-center justify-center rounded-xl bg-gray-50 text-sm text-gray-500">
          No orders placed yet.
        </div>
      ) : (
        <div className="mt-4 grid flex-1 grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZero}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {nonZero.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] || "#94a3b8"}
                    />
                  ))}
                </Pie>
                <Tooltip content={<StatusTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {distribution.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between rounded-lg px-2 py-1 text-xs hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: STATUS_COLORS[item.status] || "#94a3b8",
                    }}
                  />
                  <span className="font-medium text-gray-700">
                    {item.status}
                  </span>
                </div>
                <span className="font-semibold text-gray-900">
                  {item.count}{" "}
                  <span className="font-normal text-gray-400">
                    ({item.percentage}%)
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default OrderStatusChart;
