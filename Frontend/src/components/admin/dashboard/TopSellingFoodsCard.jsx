import { Flame, Utensils } from "lucide-react";

const TopSellingFoodsCard = ({ foods = [], loading, error, onRetry }) => {
  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-50 p-1.5 text-orange-600">
              <Flame size={16} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">
              Top Selling Dishes
            </h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Ranked by actual non-cancelled order quantities
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-center gap-3 rounded-xl border border-gray-100 p-3"
            >
              <div className="h-12 w-12 rounded-xl bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-36 rounded bg-gray-200" />
                <div className="h-3 w-24 rounded bg-gray-100" />
              </div>
              <div className="h-4 w-16 rounded bg-gray-200" />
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
      ) : foods.length === 0 ? (
        <div className="mt-5 rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
          No dish sales recorded yet.
        </div>
      ) : (
        <div className="mt-5 divide-y divide-gray-100">
          {foods.map((food) => (
            <div
              key={food.foodId || food.name}
              className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  food.rank === 1
                    ? "bg-orange-600 text-white"
                    : food.rank <= 3
                      ? "bg-orange-100 text-orange-700"
                      : "bg-gray-100 text-gray-600"
                }`}
              >
                #{food.rank}
              </span>

              {food.image ? (
                <img
                  src={food.image}
                  alt={food.name}
                  className="h-12 w-12 shrink-0 rounded-xl border border-gray-100 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                  <Utensils size={18} />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {food.name}
                </p>
                <p className="truncate text-xs text-gray-500">
                  {food.restaurantName}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-gray-900">
                  ₹{Number(food.totalRevenue || 0).toLocaleString("en-IN")}
                </p>
                <p className="text-xs font-medium text-orange-600">
                  {food.totalQuantitySold} sold
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default TopSellingFoodsCard;
