import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import KpiCardsGrid from "../components/admin/dashboard/KpiCardsGrid";
import RevenueAnalyticsChart from "../components/admin/dashboard/RevenueAnalyticsChart";
import OrderAnalyticsChart from "../components/admin/dashboard/OrderAnalyticsChart";
import OrderStatusChart from "../components/admin/dashboard/OrderStatusChart";
import TopSellingFoodsCard from "../components/admin/dashboard/TopSellingFoodsCard";
import RestaurantPerformanceCard from "../components/admin/dashboard/RestaurantPerformanceCard";
import RecentOrdersSection from "../components/admin/dashboard/RecentOrdersSection";
import RecentActivityCard from "../components/admin/dashboard/RecentActivityCard";
import { AdminAuthError, adminFetch } from "../services/adminApi";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [actionError, setActionError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // KPI stats state
  const [statsState, setStatsState] = useState({
    data: null,
    loading: true,
    error: "",
  });

  // Revenue analytics state
  const [revenuePeriod, setRevenuePeriod] = useState("monthly");
  const [revenueStartDate, setRevenueStartDate] = useState("");
  const [revenueEndDate, setRevenueEndDate] = useState("");
  const [revenueState, setRevenueState] = useState({
    data: null,
    loading: true,
    error: "",
  });

  // Order analytics state
  const [orderPeriod, setOrderPeriod] = useState("weekly");
  const [orderChartState, setOrderChartState] = useState({
    data: null,
    loading: true,
    error: "",
  });

  // Order status distribution state
  const [statusState, setStatusState] = useState({
    data: null,
    loading: true,
    error: "",
  });

  // Top-selling foods state
  const [topFoodsState, setTopFoodsState] = useState({
    data: [],
    loading: true,
    error: "",
  });

  // Restaurant performance state
  const [restaurantPerfState, setRestaurantPerfState] = useState({
    data: [],
    loading: true,
    error: "",
  });

  // Recent activity state
  const [activityState, setActivityState] = useState({
    data: [],
    loading: true,
    error: "",
  });

  // Orders list state
  const [ordersState, setOrdersState] = useState({
    data: [],
    loading: true,
    error: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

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

  const fetchStats = useCallback(async () => {
    setStatsState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await adminFetch("/admin/dashboard/stats");
      setStatsState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setStatsState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load statistics.",
      }));
    }
  }, [handleAuthRedirect]);

  const fetchRevenue = useCallback(async () => {
    setRevenueState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const params = new URLSearchParams({ period: revenuePeriod });
      if (revenueStartDate) params.set("startDate", revenueStartDate);
      if (revenueEndDate) params.set("endDate", revenueEndDate);
      const data = await adminFetch(
        `/admin/dashboard/revenue?${params.toString()}`
      );
      setRevenueState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setRevenueState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load revenue chart.",
      }));
    }
  }, [revenuePeriod, revenueStartDate, revenueEndDate, handleAuthRedirect]);

  const fetchOrderChart = useCallback(async () => {
    setOrderChartState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await adminFetch(
        `/admin/dashboard/orders?period=${encodeURIComponent(orderPeriod)}`
      );
      setOrderChartState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setOrderChartState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load order analytics.",
      }));
    }
  }, [orderPeriod, handleAuthRedirect]);

  const fetchStatusDistribution = useCallback(async () => {
    setStatusState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await adminFetch("/admin/dashboard/order-status");
      setStatusState({ data, loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setStatusState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load status distribution.",
      }));
    }
  }, [handleAuthRedirect]);

  const fetchTopFoods = useCallback(async () => {
    setTopFoodsState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await adminFetch("/admin/dashboard/top-foods?limit=6");
      setTopFoodsState({ data: data.foods || [], loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setTopFoodsState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load top dishes.",
      }));
    }
  }, [handleAuthRedirect]);

  const fetchRestaurantPerf = useCallback(async () => {
    setRestaurantPerfState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await adminFetch("/admin/dashboard/restaurant-performance");
      setRestaurantPerfState({
        data: data.restaurants || [],
        loading: false,
        error: "",
      });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setRestaurantPerfState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load restaurant performance.",
      }));
    }
  }, [handleAuthRedirect]);

  const fetchRecentActivity = useCallback(async () => {
    setActivityState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await adminFetch("/admin/dashboard/recent-activity?limit=12");
      setActivityState({
        data: data.activities || [],
        loading: false,
        error: "",
      });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setActivityState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load recent activity.",
      }));
    }
  }, [handleAuthRedirect]);

  const fetchOrders = useCallback(async () => {
    setOrdersState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const data = await adminFetch("/admin/orders");
      setOrdersState({ data: data.orders || [], loading: false, error: "" });
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setOrdersState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Failed to load orders.",
      }));
    }
  }, [handleAuthRedirect]);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      fetchStats(),
      fetchRevenue(),
      fetchOrderChart(),
      fetchStatusDistribution(),
      fetchTopFoods(),
      fetchRestaurantPerf(),
      fetchRecentActivity(),
      fetchOrders(),
    ]);
    setRefreshing(false);
  }, [
    fetchStats,
    fetchRevenue,
    fetchOrderChart,
    fetchStatusDistribution,
    fetchTopFoods,
    fetchRestaurantPerf,
    fetchRecentActivity,
    fetchOrders,
  ]);

  useEffect(() => {
    fetchStats();
    fetchStatusDistribution();
    fetchTopFoods();
    fetchRestaurantPerf();
    fetchRecentActivity();
    fetchOrders();
  }, [
    fetchStats,
    fetchStatusDistribution,
    fetchTopFoods,
    fetchRestaurantPerf,
    fetchRecentActivity,
    fetchOrders,
  ]);

  useEffect(() => {
    fetchRevenue();
  }, [fetchRevenue]);

  useEffect(() => {
    fetchOrderChart();
  }, [fetchOrderChart]);

  const handleStatusChange = async (orderId, newStatus) => {
    const currentOrder = ordersState.data.find((o) => o._id === orderId);
    if (!currentOrder) return;

    if (["Delivered", "Cancelled"].includes(currentOrder.orderStatus)) {
      setActionError("Delivered or cancelled orders cannot be updated.");
      return;
    }

    if (currentOrder.orderStatus === newStatus) return;

    try {
      setUpdatingId(orderId);
      setActionError("");

      const data = await adminFetch(`/admin/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ orderStatus: newStatus }),
      });

      setOrdersState((prev) => ({
        ...prev,
        data: prev.data.map((order) =>
          order._id === orderId ? data.order : order
        ),
      }));

      // Keep analytics synchronized with the updated order status
      await Promise.all([
        fetchStats(),
        fetchRevenue(),
        fetchOrderChart(),
        fetchStatusDistribution(),
        fetchTopFoods(),
        fetchRestaurantPerf(),
        fetchRecentActivity(),
      ]);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setActionError(err.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Welcome back to FoodieExpress Admin Panel"
      searchValue={searchTerm}
      onSearchChange={setSearchTerm}
      searchPlaceholder="Search recent orders by ID, name, phone..."
      onRefresh={refreshAll}
      refreshing={refreshing}
    >
      <div className="min-w-0 space-y-6">
        {actionError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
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

        {/* Business Statistics Cards */}
        <KpiCardsGrid
          stats={statsState.data?.stats}
          trends={statsState.data?.trends}
          loading={statsState.loading}
          error={statsState.error}
          onRetry={fetchStats}
        />

        {/* Revenue Analytics (Full Width) */}
        <RevenueAnalyticsChart
          period={revenuePeriod}
          onPeriodChange={setRevenuePeriod}
          startDate={revenueStartDate}
          endDate={revenueEndDate}
          onStartDateChange={setRevenueStartDate}
          onEndDateChange={setRevenueEndDate}
          onResetDates={() => {
            setRevenueStartDate("");
            setRevenueEndDate("");
          }}
          revenueData={revenueState.data}
          loading={revenueState.loading}
          error={revenueState.error}
          onRetry={fetchRevenue}
        />

        {/* Order Analytics + Order Status Distribution */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <OrderAnalyticsChart
              period={orderPeriod}
              onPeriodChange={setOrderPeriod}
              orderData={orderChartState.data}
              loading={orderChartState.loading}
              error={orderChartState.error}
              onRetry={fetchOrderChart}
            />
          </div>
          <div className="xl:col-span-5">
            <OrderStatusChart
              statusData={statusState.data}
              loading={statusState.loading}
              error={statusState.error}
              onRetry={fetchStatusDistribution}
            />
          </div>
        </div>

        {/* Top-Selling Dishes + Restaurant Performance */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-5">
            <TopSellingFoodsCard
              foods={topFoodsState.data}
              loading={topFoodsState.loading}
              error={topFoodsState.error}
              onRetry={fetchTopFoods}
            />
          </div>
          <div className="xl:col-span-7">
            <RestaurantPerformanceCard
              restaurants={restaurantPerfState.data}
              loading={restaurantPerfState.loading}
              error={restaurantPerfState.error}
              onRetry={fetchRestaurantPerf}
            />
          </div>
        </div>

        {/* Recent Orders + Recent Activity */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <RecentOrdersSection
              orders={ordersState.data}
              loading={ordersState.loading}
              error={ordersState.error}
              onRetry={fetchOrders}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              updatingId={updatingId}
              onStatusChange={handleStatusChange}
            />
          </div>
          <div className="xl:col-span-4">
            <RecentActivityCard
              activities={activityState.data}
              loading={activityState.loading}
              error={activityState.error}
              onRetry={fetchRecentActivity}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
