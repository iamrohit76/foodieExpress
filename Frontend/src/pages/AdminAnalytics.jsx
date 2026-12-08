import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Download,
  IndianRupee,
  Receipt,
  Repeat,
  ShoppingBag,
  Users,
  Utensils,
  X,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import RevenueAnalyticsChart from "../components/admin/dashboard/RevenueAnalyticsChart";
import OrderAnalyticsChart from "../components/admin/dashboard/OrderAnalyticsChart";
import OrderStatusChart from "../components/admin/dashboard/OrderStatusChart";
import RestaurantPerformanceCard from "../components/admin/dashboard/RestaurantPerformanceCard";
import { AdminAuthError, adminFetch } from "../services/adminApi";

const escapeCsvCell = (value) => {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

const downloadCsv = (filename, headers, rows) => {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const AdminAnalytics = () => {
  const navigate = useNavigate();

  const [period, setPeriod] = useState("monthly");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState("");

  const [revenueState, setRevenueState] = useState({
    data: null,
    loading: true,
    error: "",
  });
  const [ordersState, setOrdersState] = useState({
    data: null,
    loading: true,
    error: "",
  });
  const [statusState, setStatusState] = useState({
    data: null,
    loading: true,
    error: "",
  });
  const [topFoodsState, setTopFoodsState] = useState({
    data: [],
    loading: true,
    error: "",
  });
  const [restaurantState, setRestaurantState] = useState({
    data: [],
    loading: true,
    error: "",
  });
  const [customerState, setCustomerState] = useState({
    data: null,
    loading: true,
    error: "",
  });

  const handleAuthRedirect = useCallback(
    (err) => {
      if (err instanceof AdminAuthError) {
        navigate("/admin/login", { replace: true });
        return true;
      }
      return false;
    },
    [navigate]
  );

  const buildDateParams = useCallback(() => {
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    return params;
  }, [startDate, endDate]);

  const fetchRevenue = useCallback(async () => {
    setRevenueState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const params = buildDateParams();
      params.set("period", period);
      const data = await adminFetch(
        `/admin/dashboard/revenue?${params.toString()}`
      );
      setRevenueState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setRevenueState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load revenue report.",
      }));
    }
  }, [period, buildDateParams, handleAuthRedirect]);

  const fetchOrders = useCallback(async () => {
    setOrdersState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const params = buildDateParams();
      params.set("period", period === "yearly" ? "monthly" : period);
      const data = await adminFetch(
        `/admin/dashboard/orders?${params.toString()}`
      );
      setOrdersState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setOrdersState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load order trends.",
      }));
    }
  }, [period, buildDateParams, handleAuthRedirect]);

  const fetchStatus = useCallback(async () => {
    setStatusState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const params = buildDateParams();
      const query = params.toString();
      const data = await adminFetch(
        `/admin/dashboard/order-status${query ? `?${query}` : ""}`
      );
      setStatusState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setStatusState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load status distribution.",
      }));
    }
  }, [buildDateParams, handleAuthRedirect]);

  const fetchTopFoods = useCallback(async () => {
    setTopFoodsState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const params = buildDateParams();
      params.set("limit", "25");
      const data = await adminFetch(
        `/admin/dashboard/top-foods?${params.toString()}`
      );
      setTopFoodsState({ data: data.foods || [], loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setTopFoodsState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load food performance.",
      }));
    }
  }, [buildDateParams, handleAuthRedirect]);

  const fetchRestaurants = useCallback(async () => {
    setRestaurantState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const params = buildDateParams();
      const query = params.toString();
      const data = await adminFetch(
        `/admin/dashboard/restaurant-performance${query ? `?${query}` : ""}`
      );
      setRestaurantState({
        data: data.restaurants || [],
        loading: false,
        error: "",
      });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setRestaurantState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load restaurant performance.",
      }));
    }
  }, [buildDateParams, handleAuthRedirect]);

  const fetchCustomerStats = useCallback(async () => {
    setCustomerState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const params = buildDateParams();
      const query = params.toString();
      const data = await adminFetch(
        `/admin/dashboard/customer-stats${query ? `?${query}` : ""}`
      );
      setCustomerState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setCustomerState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load customer statistics.",
      }));
    }
  }, [buildDateParams, handleAuthRedirect]);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      fetchRevenue(),
      fetchOrders(),
      fetchStatus(),
      fetchTopFoods(),
      fetchRestaurants(),
      fetchCustomerStats(),
    ]);
    setRefreshing(false);
  }, [
    fetchRevenue,
    fetchOrders,
    fetchStatus,
    fetchTopFoods,
    fetchRestaurants,
    fetchCustomerStats,
  ]);

  useEffect(() => {
    fetchRevenue();
    fetchOrders();
  }, [fetchRevenue, fetchOrders]);

  useEffect(() => {
    fetchStatus();
    fetchTopFoods();
    fetchRestaurants();
    fetchCustomerStats();
  }, [fetchStatus, fetchTopFoods, fetchRestaurants, fetchCustomerStats]);

  const handleExportRevenueAndOrders = () => {
    const revRows = revenueState.data?.data || [];
    const ordMap = new Map(
      (ordersState.data?.data || []).map((item) => [item.key, item])
    );

    if (!revRows.length) {
      setActionError("No revenue or order data available to export.");
      return;
    }

    setActionError("");
    downloadCsv(
      `foodieexpress-revenue-orders-${period}.csv`,
      [
        "Period",
        "Delivered Revenue (INR)",
        "Delivered Orders",
        "Total Orders",
        "Active Orders",
        "Pending Orders",
        "Cancelled Orders",
      ],
      revRows.map((row) => {
        const ord = ordMap.get(row.key);
        return [
          row.label,
          row.revenue,
          row.orders,
          ord?.totalOrders ?? row.orders,
          ord?.activeOrders ?? 0,
          ord?.pendingOrders ?? 0,
          ord?.cancelledOrders ?? 0,
        ];
      })
    );
  };

  const handleExportRestaurants = () => {
    if (!restaurantState.data.length) {
      setActionError("No restaurant performance data available to export.");
      return;
    }
    setActionError("");
    downloadCsv(
      "foodieexpress-restaurant-performance.csv",
      [
        "Restaurant",
        "Location",
        "Status",
        "Total Orders",
        "Delivered Orders",
        "Revenue (INR)",
        "Average Order Value (INR)",
      ],
      restaurantState.data.map((r) => [
        r.name,
        r.location,
        r.isActive ? "Active" : "Inactive",
        r.totalOrders,
        r.deliveredOrders,
        r.revenue,
        r.averageOrderValue,
      ])
    );
  };

  const handleExportFoods = () => {
    if (!topFoodsState.data.length) {
      setActionError("No food performance data available to export.");
      return;
    }
    setActionError("");
    downloadCsv(
      "foodieexpress-food-performance.csv",
      [
        "Rank",
        "Food Name",
        "Category",
        "Restaurant",
        "Quantity Sold",
        "Orders",
        "Delivered Revenue (INR)",
      ],
      topFoodsState.data.map((f) => [
        f.rank,
        f.name,
        f.category,
        f.restaurantName,
        f.totalQuantitySold,
        f.orderCount,
        f.totalRevenue,
      ])
    );
  };

  const summary = customerState.data?.summary;
  const topCustomers = customerState.data?.topCustomers || [];
  const aov =
    summary && summary.deliveredOrders > 0
      ? Math.round(summary.deliveredRevenue / summary.deliveredOrders)
      : 0;

  return (
    <AdminLayout
      title="Analytics & Reports"
      subtitle="Deep-dive revenue, order trends, restaurant metrics, and CSV exports"
      onRefresh={refreshAll}
      refreshing={refreshing}
      headerActions={
        <button
          type="button"
          onClick={handleExportRevenueAndOrders}
          className="flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-orange-600 px-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-orange-700"
        >
          <Download size={16} />
          Export CSV
        </button>
      }
    >
      <div className="min-w-0 space-y-6">
        {actionError && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="rounded-lg p-1 hover:bg-red-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Global Date Range & Granularity Toolbar */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Timeframe:
            </span>
            <div className="inline-flex rounded-xl bg-gray-100 p-1">
              {["daily", "weekly", "monthly"].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    period === p
                      ? "bg-white text-orange-600 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Calendar size={15} className="text-orange-600" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Report start date"
              className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-500 focus:bg-white"
            />
            <span className="text-xs text-gray-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="Report end date"
              className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 outline-none focus:border-orange-500 focus:bg-white"
            />
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
                className="rounded-xl bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-200"
              >
                Clear Dates
              </button>
            )}
          </div>
        </section>

        {/* Customer & Range KPIs */}
        {customerState.error ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{customerState.error}</span>
            <button
              type="button"
              onClick={fetchCustomerStats}
              className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200"
            >
              Retry
            </button>
          </div>
        ) : customerState.loading || !summary ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs"
              >
                <div className="h-3.5 w-28 rounded bg-gray-200" />
                <div className="mt-4 h-7 w-20 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Delivered Revenue
                </p>
                <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                  <IndianRupee size={17} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                ₹{Number(summary.deliveredRevenue).toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {summary.deliveredOrders} delivered orders
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Order Volume
                </p>
                <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
                  <ShoppingBag size={17} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {summary.totalOrders}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {summary.registeredOrders} registered · {summary.guestOrders}{" "}
                guest
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Average Order Value
                </p>
                <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
                  <Receipt size={17} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                ₹{aov.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Delivered orders average
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Customer Reach
                </p>
                <div className="rounded-xl bg-sky-50 p-2 text-sky-600">
                  <Repeat size={17} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {summary.uniqueOrderingCustomers}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {summary.repeatCustomersCount} repeat ·{" "}
                {summary.totalRegisteredCustomers} registered
              </p>
            </div>
          </div>
        )}

        {/* Revenue Chart */}
        <RevenueAnalyticsChart
          period={period}
          onPeriodChange={setPeriod}
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onResetDates={() => {
            setStartDate("");
            setEndDate("");
          }}
          revenueData={revenueState.data}
          loading={revenueState.loading}
          error={revenueState.error}
          onRetry={fetchRevenue}
        />

        {/* Order Trends & Status Distribution */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <OrderAnalyticsChart
              period={period === "yearly" ? "monthly" : period}
              onPeriodChange={setPeriod}
              orderData={ordersState.data}
              loading={ordersState.loading}
              error={ordersState.error}
              onRetry={fetchOrders}
            />
          </div>
          <div className="xl:col-span-5">
            <OrderStatusChart
              statusData={statusState.data}
              loading={statusState.loading}
              error={statusState.error}
              onRetry={fetchStatus}
            />
          </div>
        </div>

        {/* Restaurant Performance + Export */}
        <div className="space-y-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleExportRestaurants}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <Download size={14} className="text-orange-600" />
              Export Restaurant CSV
            </button>
          </div>
          <RestaurantPerformanceCard
            restaurants={restaurantState.data}
            loading={restaurantState.loading}
            error={restaurantState.error}
            onRetry={fetchRestaurants}
          />
        </div>

        {/* Food Item Performance Table + Export */}
        <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-orange-50 p-1.5 text-orange-600">
                <Utensils size={16} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Food Item Performance
                </h2>
                <p className="text-xs text-gray-500">
                  Quantities sold and delivered revenue per dish
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportFoods}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <Download size={14} className="text-orange-600" />
              Export Food CSV
            </button>
          </div>

          {topFoodsState.loading ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Loading food performance...
            </div>
          ) : topFoodsState.error ? (
            <div className="p-8 text-center text-sm text-red-600">
              {topFoodsState.error}
            </div>
          ) : topFoodsState.data.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              No food sales found for this date range.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Rank</th>
                    <th className="px-5 py-3.5">Dish</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Restaurant</th>
                    <th className="px-5 py-3.5 text-right">Qty Sold</th>
                    <th className="px-5 py-3.5 text-right">Orders</th>
                    <th className="px-5 py-3.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {topFoodsState.data.map((item) => (
                    <tr
                      key={item.foodId || item.name}
                      className="hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-3 font-bold text-orange-600">
                        #{item.rank}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                              <Utensils size={14} />
                            </div>
                          )}
                          <span className="font-semibold text-gray-900">
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600">
                        {item.category}
                      </td>
                      <td className="px-5 py-3 text-gray-600">
                        {item.restaurantName}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">
                        {item.totalQuantitySold}
                      </td>
                      <td className="px-5 py-3 text-right text-gray-600">
                        {item.orderCount}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-gray-900">
                        ₹
                        {Number(item.totalRevenue || 0).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Customer Order Statistics Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-orange-50 p-1.5 text-orange-600">
                <Users size={16} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Customer Order Statistics
                </h2>
                <p className="text-xs text-gray-500">
                  Top customers ranked by delivered spend and order frequency
                </p>
              </div>
            </div>
          </div>

          {customerState.loading ? (
            <div className="p-8 text-center text-sm text-gray-500">
              Loading customer statistics...
            </div>
          ) : topCustomers.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              No customer orders found for this date range.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Phone</th>
                    <th className="px-5 py-3.5">Account Type</th>
                    <th className="px-5 py-3.5 text-right">Total Orders</th>
                    <th className="px-5 py-3.5 text-right">Delivered</th>
                    <th className="px-5 py-3.5 text-right">Total Spent</th>
                    <th className="px-5 py-3.5 text-right">Last Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {topCustomers.map((cust) => (
                    <tr key={cust._id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-3 font-semibold text-gray-900">
                        {cust.name || "Customer"}
                      </td>
                      <td className="px-5 py-3 text-gray-600">
                        {cust.phone || "N/A"}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            cust.userId
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {cust.userId ? "Registered" : "Guest"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-gray-900">
                        {cust.totalOrders}
                      </td>
                      <td className="px-5 py-3 text-right text-gray-600">
                        {cust.deliveredOrders}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-gray-900">
                        ₹{Number(cust.totalSpent || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-gray-500">
                        {cust.lastOrderAt
                          ? new Date(cust.lastOrderAt).toLocaleDateString(
                              "en-IN"
                            )
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
};

export default AdminAnalytics;
