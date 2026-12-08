import {
  Activity,
  CheckCircle2,
  Pencil,
  ShoppingBag,
  Store,
  Utensils,
  XCircle,
} from "lucide-react";

const EVENT_CONFIG = {
  order_placed: {
    icon: ShoppingBag,
    badge: "bg-blue-50 text-blue-600",
  },
  order_delivered: {
    icon: CheckCircle2,
    badge: "bg-emerald-50 text-emerald-600",
  },
  order_cancelled: {
    icon: XCircle,
    badge: "bg-rose-50 text-rose-600",
  },
  restaurant_added: {
    icon: Store,
    badge: "bg-amber-50 text-amber-600",
  },
  food_added: {
    icon: Utensils,
    badge: "bg-orange-50 text-orange-600",
  },
  food_updated: {
    icon: Pencil,
    badge: "bg-indigo-50 text-indigo-600",
  },
};

const formatEventTime = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const RecentActivityCard = ({
  activities = [],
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
              <Activity size={16} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Latest order, restaurant, and menu updates from database records
          </p>
        </div>
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex animate-pulse items-start gap-3 rounded-xl p-2"
            >
              <div className="h-9 w-9 rounded-xl bg-gray-200" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-44 rounded bg-gray-200" />
                <div className="h-3 w-28 rounded bg-gray-100" />
              </div>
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
      ) : activities.length === 0 ? (
        <div className="mt-5 rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
          No recent activity recorded yet.
        </div>
      ) : (
        <div className="mt-5 max-h-[420px] space-y-3 overflow-y-auto pr-1">
          {activities.map((item) => {
            const config = EVENT_CONFIG[item.type] || EVENT_CONFIG.order_placed;
            const Icon = config.icon;

            return (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-xl border border-gray-100 p-3 transition hover:bg-gray-50/80"
              >
                <div className={`shrink-0 rounded-xl p-2 ${config.badge}`}>
                  <Icon size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-gray-500">
                    {item.description}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-medium text-gray-400">
                  {formatEventTime(item.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default RecentActivityCard;
