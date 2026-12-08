import { useMemo, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import {
  ORDER_STATUSES,
  getOrderStatusBadge,
} from "../../../utils/orderStatus";

const PAGE_SIZE = 6;

const getOrderRestaurants = (order) => {
  const names = (order.tracking?.restaurantStops || [])
    .map((stop) => stop.name)
    .filter(Boolean);
  return names.length ? names.join(", ") : "—";
};

const RecentOrdersSection = ({
  orders = [],
  loading,
  error,
  onRetry,
  searchTerm,
  onSearchChange,
  updatingId,
  onStatusChange,
}) => {
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const selectedOrder = useMemo(
    () =>
      selectedOrderId
        ? orders.find((o) => o._id === selectedOrderId) || null
        : null,
    [orders, selectedOrderId]
  );

  const filteredOrders = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return orders.filter((order) => {
      const restaurantNames = getOrderRestaurants(order).toLowerCase();
      const matchesSearch =
        !query ||
        order._id?.toLowerCase().includes(query) ||
        order.customer?.name?.toLowerCase().includes(query) ||
        order.customer?.phone?.includes(query) ||
        restaurantNames.includes(query);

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

  const clearFilters = () => {
    onSearchChange("");
    setStatusFilter("All");
    setDateFilter("");
    setPage(1);
  };

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Inspect order items, filter by status or date, and update live delivery state
            </p>
          </div>
          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 ring-1 ring-orange-200/60">
            {filteredOrders.length} of {orders.length} Orders
          </span>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 gap-3 border-b border-gray-100 bg-gray-50/60 p-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setPage(1);
              }}
              placeholder="Order ID, customer, phone..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="relative">
            <Filter
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
            >
              <option value="All">All Statuses</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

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
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Clear Filters
          </button>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-orange-600"
            />
            <p className="mt-3 text-sm text-gray-500">Loading orders...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        ) : paginatedOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="font-semibold text-gray-700">
              No matching orders found
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        ) : (
          <>
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1060px] text-left">
                <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Order ID</th>
                    <th className="px-5 py-3.5">Customer Name</th>
                    <th className="px-5 py-3.5">Restaurant</th>
                    <th className="px-5 py-3.5">Items</th>
                    <th className="px-5 py-3.5">Order Date</th>
                    <th className="px-5 py-3.5">Total Amount</th>
                    <th className="px-5 py-3.5">Payment</th>
                    <th className="px-5 py-3.5">Order Status</th>
                    <th className="px-5 py-3.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {paginatedOrders.map((order) => {
                    const itemCount = (order.items || []).reduce(
                      (sum, i) => sum + (i.quantity || 1),
                      0
                    );
                    const isFinal = ["Delivered", "Cancelled"].includes(
                      order.orderStatus
                    );

                    return (
                      <tr key={order._id} className="hover:bg-gray-50/80">
                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-gray-700">
                          #{order._id.slice(-8).toUpperCase()}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-gray-900">
                            {order.customer?.name || "N/A"}
                          </p>
                          <p className="text-xs text-gray-500">
                            {order.customer?.phone || "N/A"}
                          </p>
                        </td>
                        <td className="max-w-[180px] truncate px-5 py-3.5 text-gray-600">
                          {getOrderRestaurants(order)}
                        </td>
                        <td className="px-5 py-3.5 text-gray-600">
                          {itemCount} {itemCount === 1 ? "item" : "items"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-xs text-gray-600">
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
                        <td className="whitespace-nowrap px-5 py-3.5 font-bold text-gray-900">
                          ₹
                          {Number(order.totalAmount || 0).toLocaleString(
                            "en-IN"
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-xs font-semibold text-gray-800">
                            {order.paymentMethod || "COD"}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            {order.paymentStatus || "Pending"}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${getOrderStatusBadge(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <select
                              value={order.orderStatus}
                              disabled={updatingId === order._id || isFinal}
                              onChange={(e) =>
                                onStatusChange(order._id, e.target.value)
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
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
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
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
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

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrderId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Order Details
                </h3>
                <p className="mt-0.5 break-all text-xs text-gray-500">
                  Order ID: #{selectedOrder._id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <section>
                <h4 className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-700">
                  <User size={16} className="text-orange-600" />
                  Customer & Delivery
                </h4>
                <div className="grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">Customer Name</p>
                    <p className="font-semibold text-gray-900">
                      {selectedOrder.customer?.name || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="flex items-center gap-1.5 font-semibold text-gray-900">
                      <Phone size={14} className="text-gray-400" />
                      {selectedOrder.customer?.phone || "N/A"}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-gray-500">Delivery Address</p>
                    <p className="flex items-start gap-1.5 font-medium text-gray-800">
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-gray-400"
                      />
                      <span>
                        {selectedOrder.customer?.address || "N/A"},{" "}
                        {selectedOrder.customer?.city || ""}{" "}
                        {selectedOrder.customer?.pincode || ""}
                      </span>
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <h4 className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-700">
                  <ShoppingBag size={16} className="text-orange-600" />
                  Ordered Items
                </h4>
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
                          className="h-14 w-14 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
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

              <section className="rounded-xl bg-gray-50 p-4 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">Payment Method</span>
                  <span className="font-semibold">
                    {selectedOrder.paymentMethod || "COD"} (
                    {selectedOrder.paymentStatus || "Pending"})
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">Order Status</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${getOrderStatusBadge(
                      selectedOrder.orderStatus
                    )}`}
                  >
                    {selectedOrder.orderStatus}
                  </span>
                </div>
                <div className="mt-2 flex justify-between border-t border-gray-200 pt-2.5">
                  <span className="font-bold text-gray-900">Total Amount</span>
                  <span className="text-lg font-bold text-orange-600">
                    ₹
                    {Number(selectedOrder.totalAmount || 0).toLocaleString(
                      "en-IN"
                    )}
                  </span>
                </div>
              </section>
            </div>

            <div className="border-t p-5">
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                className="w-full rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RecentOrdersSection;
