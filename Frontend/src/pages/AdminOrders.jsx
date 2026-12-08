import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  Filter,
  MapPin,
  PackageCheck,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Store,
  Truck,
  User,
  X,
  XCircle,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import { AdminAuthError, adminFetch } from "../services/adminApi";
import { ORDER_STATUSES, getOrderStatusBadge } from "../utils/orderStatus";

const PAGE_SIZE = 10;

const getOrderRestaurants = (order) => {
  const names = (order.tracking?.restaurantStops || [])
    .map((stop) => stop.name)
    .filter(Boolean);
  return names.length ? names.join(", ") : "—";
};

const AdminOrders = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState(
    () => searchParams.get("search") || ""
  );
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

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

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await adminFetch("/admin/orders");
      setOrders(data.orders || []);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to fetch orders.");
    } finally {
      setLoading(false);
    }
  }, [handleAuthRedirect]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, newStatus) => {
    const currentOrder = orders.find((o) => o._id === orderId);
    if (!currentOrder) return;

    if (["Delivered", "Cancelled"].includes(currentOrder.orderStatus)) {
      setError("Delivered or cancelled orders cannot be updated.");
      return;
    }

    if (currentOrder.orderStatus === newStatus) return;

    try {
      setUpdatingId(orderId);
      setError("");
      setSuccess("");

      const data = await adminFetch(`/admin/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ orderStatus: newStatus }),
      });

      setOrders((previous) =>
        previous.map((order) => (order._id === orderId ? data.order : order))
      );
      setSuccess(
        `Order #${orderId.slice(-8).toUpperCase()} updated to ${newStatus}.`
      );
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const statusCounts = useMemo(() => {
    const counts = {
      All: orders.length,
      Placed: 0,
      Confirmed: 0,
      Preparing: 0,
      "Ready for Pickup": 0,
      "Out for Delivery": 0,
      Delivered: 0,
      Cancelled: 0,
    };

    orders.forEach((order) => {
      if (Object.hasOwn(counts, order.orderStatus)) {
        counts[order.orderStatus] += 1;
      }
    });

    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return orders.filter((order) => {
      const restaurantText = getOrderRestaurants(order).toLowerCase();
      const matchesSearch =
        !query ||
        order._id?.toLowerCase().includes(query) ||
        order.customer?.name?.toLowerCase().includes(query) ||
        order.customer?.phone?.includes(query) ||
        restaurantText.includes(query);

      const orderDate = order.createdAt
        ? (() => {
            const d = new Date(order.createdAt);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, "0");
            const day = String(d.getDate()).padStart(2, "0");
            return `${y}-${m}-${day}`;
          })()
        : "";

      const matchesStatus =
        statusFilter === "All" || order.orderStatus === statusFilter;
      const matchesDate = !dateFilter || orderDate === dateFilter;

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [orders, searchTerm, statusFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const selectedOrder = useMemo(
    () =>
      selectedOrderId
        ? orders.find((o) => o._id === selectedOrderId) || null
        : null,
    [orders, selectedOrderId]
  );

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setDateFilter("");
    setPage(1);
  };

  const kpiCards = [
    {
      label: "Total Orders",
      filterKey: "All",
      value: statusCounts.All,
      icon: ShoppingBag,
      tone: "bg-slate-100 text-slate-700",
    },
    {
      label: "Pending",
      filterKey: "Placed",
      value: statusCounts.Placed,
      icon: Clock,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "Confirmed",
      filterKey: "Confirmed",
      value: statusCounts.Confirmed,
      icon: PackageCheck,
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Preparing",
      filterKey: "Preparing",
      value: statusCounts.Preparing,
      icon: ChefHat,
      tone: "bg-amber-50 text-amber-600",
    },
    {
      label: "Out for Delivery",
      filterKey: "Out for Delivery",
      value: statusCounts["Out for Delivery"],
      icon: Truck,
      tone: "bg-orange-50 text-orange-600",
    },
    {
      label: "Delivered",
      filterKey: "Delivered",
      value: statusCounts.Delivered,
      icon: CheckCircle2,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cancelled",
      filterKey: "Cancelled",
      value: statusCounts.Cancelled,
      icon: XCircle,
      tone: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <AdminLayout
      title="Order Management"
      subtitle="Track, filter, inspect, and update live customer orders"
      searchValue={searchTerm}
      onSearchChange={(val) => {
        setSearchTerm(val);
        setPage(1);
      }}
      searchPlaceholder="Search by Order ID, customer name or phone..."
      onRefresh={fetchOrders}
      refreshing={loading}
    >
      <div className="min-w-0 space-y-6">
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{error}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchOrders}
                className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-100/50"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setError("")}
                className="rounded-lg p-1 hover:bg-red-100"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {success && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="rounded-lg p-1 hover:bg-emerald-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Clickable Order Status Summary Cards */}
        {loading && orders.length === 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-2xl border border-gray-200/80 bg-white p-4 shadow-xs"
              >
                <div className="h-3 w-20 rounded bg-gray-200" />
                <div className="mt-3 h-7 w-12 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              const isSelected = statusFilter === card.filterKey;

              return (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => {
                    setStatusFilter(card.filterKey);
                    setPage(1);
                  }}
                  className={`rounded-2xl border p-4 text-left shadow-xs transition ${
                    isSelected
                      ? "border-orange-500 bg-orange-50/40 ring-2 ring-orange-100"
                      : "border-gray-200/80 bg-white hover:border-orange-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-gray-500">
                      {card.label}
                    </span>
                    <div className={`shrink-0 rounded-lg p-1.5 ${card.tone}`}>
                      <Icon size={15} />
                    </div>
                  </div>
                  <p className="mt-2.5 text-2xl font-bold text-gray-900">
                    {card.value}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Search & Filter Panel */}
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-orange-600" />
              <h2 className="text-sm font-bold text-gray-900">
                Search & Filter Orders
              </h2>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-orange-600 hover:text-orange-700"
            >
              Reset Filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Order ID, customer name or phone..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by order status"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Order Statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status} ({statusCounts[status] ?? 0})
                </option>
              ))}
            </select>

            <div className="relative">
              <Calendar
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by order date"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>
          </div>
        </section>

        {/* Orders Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">All Orders</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Inspect full customer delivery details and advance fulfillment status
              </p>
            </div>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 ring-1 ring-orange-200/60">
              {filteredOrders.length} of {orders.length} Orders
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-orange-600"
              />
              <p className="mt-3 text-sm text-gray-500">Loading orders...</p>
            </div>
          ) : paginatedOrders.length === 0 ? (
            <div className="p-12 text-center">
              <ShoppingBag size={38} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold text-gray-700">No orders found</p>
              <p className="mt-1 text-xs text-gray-500">
                Try adjusting your search query, status filter, or date.
              </p>
            </div>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[1080px] text-left">
                  <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Order ID</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Restaurant</th>
                      <th className="px-5 py-3.5">Items</th>
                      <th className="px-5 py-3.5">Order Date</th>
                      <th className="px-5 py-3.5">Total</th>
                      <th className="px-5 py-3.5">Payment</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 text-sm">
                    {paginatedOrders.map((order) => {
                      const itemCount = (order.items || []).reduce(
                        (sum, item) => sum + (item.quantity || 1),
                        0
                      );
                      const isFinal = ["Delivered", "Cancelled"].includes(
                        order.orderStatus
                      );

                      return (
                        <tr key={order._id} className="hover:bg-gray-50/80">
                          <td className="px-5 py-4 font-mono text-xs font-semibold text-gray-700">
                            #{order._id.slice(-8).toUpperCase()}
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-900">
                              {order.customer?.name || "N/A"}
                            </p>
                            <p className="text-xs text-gray-500">
                              {order.customer?.phone || "N/A"}
                            </p>
                          </td>

                          <td className="max-w-[180px] truncate px-5 py-4 text-gray-600">
                            {getOrderRestaurants(order)}
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {itemCount} {itemCount === 1 ? "item" : "items"}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-600">
                            {order.createdAt
                              ? new Intl.DateTimeFormat("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }).format(new Date(order.createdAt))
                              : "N/A"}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 font-bold text-gray-900">
                            ₹
                            {Number(order.totalAmount || 0).toLocaleString(
                              "en-IN"
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-xs font-semibold text-gray-800">
                              {order.paymentMethod || "COD"}
                            </p>
                            <p className="text-[11px] text-gray-500">
                              {order.paymentStatus || "Pending"}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${getOrderStatusBadge(
                                order.orderStatus
                              )}`}
                            >
                              {order.orderStatus}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <select
                                value={order.orderStatus}
                                disabled={updatingId === order._id || isFinal}
                                onChange={(e) =>
                                  handleStatusChange(order._id, e.target.value)
                                }
                                aria-label={`Update status for order ${order._id}`}
                                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium outline-none focus:border-orange-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-60"
                              >
                                {ORDER_STATUSES.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() => setSelectedOrderId(order._id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1.5 text-xs font-semibold text-orange-600 transition hover:bg-orange-100"
                              >
                                <Eye size={14} />
                                Details
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-3.5">
                  <p className="text-xs text-gray-500">
                    Page {safePage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <ChevronLeft size={14} />
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Detailed Order Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Order Details
                </h2>
                <p className="mt-0.5 break-all font-mono text-xs text-gray-500">
                  #{selectedOrder._id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* Customer & Delivery Address */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <section className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600">
                    <User size={15} className="text-orange-600" />
                    Customer Information
                  </h3>
                  <p className="text-sm font-semibold text-gray-900">
                    {selectedOrder.customer?.name || "N/A"}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-600">
                    <Phone size={14} className="text-gray-400" />
                    {selectedOrder.customer?.phone || "N/A"}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Ordered:{" "}
                    {selectedOrder.createdAt
                      ? new Date(selectedOrder.createdAt).toLocaleString(
                          "en-IN"
                        )
                      : "N/A"}
                  </p>
                </section>

                <section className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600">
                    <MapPin size={15} className="text-orange-600" />
                    Delivery Address
                  </h3>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedOrder.customer?.address || "N/A"}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {selectedOrder.customer?.city || ""}{" "}
                    {selectedOrder.customer?.pincode || ""}
                  </p>
                  {selectedOrder.customer?.coordinates?.lat != null && (
                    <p className="mt-1.5 font-mono text-xs text-gray-500">
                      Pin: {selectedOrder.customer.coordinates.lat.toFixed(5)},{" "}
                      {selectedOrder.customer.coordinates.lng.toFixed(5)}
                    </p>
                  )}
                </section>
              </div>

              {/* Restaurant Details */}
              <section className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600">
                  <Store size={15} className="text-orange-600" />
                  Restaurant Details
                </h3>
                {(selectedOrder.tracking?.restaurantStops || []).length > 0 ? (
                  <div className="space-y-2">
                    {selectedOrder.tracking.restaurantStops.map((stop, idx) => (
                      <div
                        key={stop.restaurantId || idx}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-gray-900">
                            {stop.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {stop.location || "Location unavailable"}
                          </p>
                        </div>
                        {stop.deliveryTime && (
                          <span className="text-xs font-medium text-orange-600">
                            Est: {stop.deliveryTime}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    No restaurant metadata stored on this order.
                  </p>
                )}
              </section>

              {/* Ordered Food Items */}
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600">
                  <ShoppingBag size={15} className="text-orange-600" />
                  Ordered Food Items
                </h3>
                <div className="space-y-2.5">
                  {(selectedOrder.items || []).map((item, idx) => (
                    <div
                      key={item._id || idx}
                      className="flex items-center gap-3.5 rounded-xl border border-gray-100 p-3"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-14 w-14 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                          N/A
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          ₹{item.price} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold text-gray-900">
                        ₹
                        {Number(item.price * item.quantity).toLocaleString(
                          "en-IN"
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* COD Payment & Status Update */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <section className="rounded-xl bg-gray-50 p-4 text-sm">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-600">
                    <CreditCard size={15} className="text-orange-600" />
                    COD Payment Summary
                  </h3>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Payment Method</span>
                    <span className="font-semibold text-gray-900">
                      {selectedOrder.paymentMethod || "COD"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Payment Status</span>
                    <span className="font-semibold text-gray-900">
                      {selectedOrder.paymentStatus || "Pending"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-gray-500">Delivery Fee</span>
                    <span className="font-semibold text-gray-900">
                      ₹{selectedOrder.deliveryFee || 0}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-gray-200 pt-2">
                    <span className="font-bold text-gray-900">Order Total</span>
                    <span className="text-lg font-bold text-orange-600">
                      ₹
                      {Number(selectedOrder.totalAmount || 0).toLocaleString(
                        "en-IN"
                      )}
                    </span>
                  </div>
                </section>

                <section className="rounded-xl bg-gray-50 p-4">
                  <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-600">
                    Update Order Status
                  </h3>
                  <div className="mb-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusBadge(
                        selectedOrder.orderStatus
                      )}`}
                    >
                      Current: {selectedOrder.orderStatus}
                    </span>
                  </div>
                  <select
                    value={selectedOrder.orderStatus}
                    disabled={
                      updatingId === selectedOrder._id ||
                      ["Delivered", "Cancelled"].includes(
                        selectedOrder.orderStatus
                      )
                    }
                    onChange={(e) =>
                      handleStatusChange(selectedOrder._id, e.target.value)
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-orange-500 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-60"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </section>
              </div>
            </div>

            <div className="border-t border-gray-100 px-6 py-4">
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Close Order Details
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
