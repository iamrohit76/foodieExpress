import { Store } from "lucide-react";

const RestaurantPerformanceCard = ({
  restaurants = [],
  loading,
  error,
  onRetry,
}) => {
  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-50 p-1.5 text-orange-600">
              <Store size={16} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">
              Restaurant Performance
            </h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Orders, delivered revenue, and average order value per restaurant
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-center gap-3 rounded-xl border border-gray-100 p-3"
            >
              <div className="h-11 w-11 rounded-xl bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-32 rounded bg-gray-200" />
                <div className="h-3 w-20 rounded bg-gray-100" />
              </div>
              <div className="h-4 w-20 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-red-100 bg-red-50/50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
          >
            Retry
          </button>
        </div>
      ) : restaurants.length === 0 ? (
        <div className="mt-5 rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
          No restaurants registered yet.
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left">
            <thead>
              <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                <th className="pb-3 pr-3">Restaurant</th>
                <th className="px-3 pb-3">Status</th>
                <th className="px-3 pb-3 text-right">Orders</th>
                <th className="px-3 pb-3 text-right">Revenue</th>
                <th className="pb-3 pl-3 text-right">Avg Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {restaurants.map((rest) => (
                <tr key={rest.restaurantId} className="hover:bg-gray-50/70">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      {rest.image ? (
                        <img
                          src={rest.image}
                          alt={rest.name}
                          className="h-10 w-10 shrink-0 rounded-xl border border-gray-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                          <Store size={16} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-gray-900">
                          {rest.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {rest.location || rest.cuisine || "FoodieExpress partner"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        rest.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {rest.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold text-gray-800">
                    {rest.totalOrders}
                  </td>
                  <td className="px-3 py-3 text-right font-bold text-gray-900">
                    ₹{Number(rest.revenue || 0).toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 pl-3 text-right text-gray-600">
                    ₹{Number(rest.averageOrderValue || 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default RestaurantPerformanceCard;
