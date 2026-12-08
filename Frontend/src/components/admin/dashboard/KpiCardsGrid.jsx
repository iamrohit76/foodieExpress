import {
  Activity,
  CheckCircle2,
  Clock,
  IndianRupee,
  Minus,
  Receipt,
  ShoppingBag,
  Store,
  TrendingDown,
  TrendingUp,
  Tag,
  Users,
  Utensils,
  XCircle,
} from "lucide-react";

const TrendBadge = ({ trend, fallbackLabel }) => {
  if (!trend) {
    return (
      <span className="text-xs font-medium text-gray-500">
        {fallbackLabel}
      </span>
    );
  }

  if (!trend.hasBaseline) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500">
        <Minus size={12} />
        {trend.direction === "up"
          ? "New in last 30d"
          : fallbackLabel || "No prior period"}
      </span>
    );
  }

  if (trend.direction === "up") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
        <TrendingUp size={12} />+{trend.percent}% vs prev 30d
      </span>
    );
  }

  if (trend.direction === "down") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
        <TrendingDown size={12} />
        {trend.percent}% vs prev 30d
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
      <Minus size={12} />
      0% vs prev 30d
    </span>
  );
};

const KpiCardsGrid = ({ stats, trends, loading, error, onRetry }) => {
  if (error) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        <span>Unable to load business statistics: {error}</span>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-white px-3 py-1.5 font-semibold text-red-700 shadow-xs ring-1 ring-red-200 hover:bg-red-100/50"
        >
          Retry
        </button>
      </div>
    );
  }

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 15 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-24 rounded bg-gray-200" />
              <div className="h-9 w-9 rounded-xl bg-gray-200" />
            </div>
            <div className="mt-4 h-7 w-20 rounded bg-gray-200" />
            <div className="mt-3 h-4 w-28 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    );
  }

  const formatINR = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const cards = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      iconBg: "bg-orange-50 text-orange-600",
      trend: trends?.totalOrders,
      fallback: "All-time orders",
    },
    {
      title: "Total Revenue",
      value: formatINR(stats.totalRevenue),
      icon: IndianRupee,
      iconBg: "bg-emerald-50 text-emerald-600",
      trend: trends?.totalRevenue,
      fallback: "Delivered orders",
    },
    {
      title: "Total Restaurants",
      value: stats.totalRestaurants,
      icon: Store,
      iconBg: "bg-amber-50 text-amber-600",
      fallback: `${stats.activeRestaurants} active`,
    },
    {
      title: "Total Food Items",
      value: stats.totalFoodItems,
      icon: Utensils,
      iconBg: "bg-orange-50 text-orange-600",
      fallback: `${stats.availableFoodItems} available`,
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      iconBg: "bg-sky-50 text-sky-600",
      trend: trends?.totalCustomers,
      fallback: "Registered accounts",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      icon: Clock,
      iconBg: "bg-yellow-50 text-yellow-600",
      fallback: "Awaiting confirmation",
    },
    {
      title: "Delivered Orders",
      value: stats.deliveredOrders,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      trend: trends?.deliveredOrders,
      fallback: "Completed deliveries",
    },
    {
      title: "Cancelled Orders",
      value: stats.cancelledOrders,
      icon: XCircle,
      iconBg: "bg-rose-50 text-rose-600",
      trend: trends?.cancelledOrders,
      fallback: "Cancelled total",
    },
    {
      title: "Active Orders",
      value: stats.activeOrders,
      icon: Activity,
      iconBg: "bg-indigo-50 text-indigo-600",
      fallback: "In progress now",
    },
    {
      title: "Average Order Value",
      value: formatINR(stats.averageOrderValue),
      icon: Receipt,
      iconBg: "bg-orange-50 text-orange-600",
      trend: trends?.averageOrderValue,
      fallback: "Per delivered order",
    },
    {
      title: "Discounted Food Items",
      value: stats.totalDiscountedFoodItems,
      icon: Tag,
      iconBg: "bg-orange-50 text-orange-600",
      fallback: "With a configured offer",
    },
    {
      title: "Active Discounts",
      value: stats.activeDiscounts,
      icon: Tag,
      iconBg: "bg-emerald-50 text-emerald-600",
      fallback: "Currently eligible",
    },
    {
      title: "Expired Discounts",
      value: stats.expiredDiscounts,
      icon: Clock,
      iconBg: "bg-gray-100 text-gray-600",
      fallback: "Past their end date",
    },
    {
      title: "Total Discount Given",
      value: formatINR(stats.totalDiscountGiven),
      icon: IndianRupee,
      iconBg: "bg-rose-50 text-rose-600",
      fallback: "Non-cancelled orders",
    },
    {
      title: "Discounted Orders",
      value: stats.discountedOrders,
      icon: ShoppingBag,
      iconBg: "bg-indigo-50 text-indigo-600",
      fallback: "Orders with a saving",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs transition hover:border-orange-200 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {card.title}
              </p>
              <div className={`shrink-0 rounded-xl p-2.5 ${card.iconBg}`}>
                <Icon size={18} />
              </div>
            </div>

            <p className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
              {card.value}
            </p>

            <div className="mt-3">
              <TrendBadge trend={card.trend} fallbackLabel={card.fallback} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KpiCardsGrid;
