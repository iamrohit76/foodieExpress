
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  MapPin,
  Calendar,
  ShoppingBag,
  RefreshCw,
  XCircle,
  ArrowRight,
  Phone,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";
import DeliveryLocationMap from "../components/maps/DeliveryLocationMap";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_BASE = `${API_URL}/api`;

const MyOrders = () => {
  const navigate = useNavigate();

  const { token, logout } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // Handle expired authentication
  const handleAuthError = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Fetch customer orders
  const fetchMyOrders = useCallback(async () => {
    if (!token) {
      setOrders([]);
      setLoading(false);
      setError("Please login to view your orders.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/orders/my-orders`,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        handleAuthError();
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch your orders."
        );
      }

      setOrders(
        Array.isArray(data.orders) ? data.orders : []
      );

    } catch (err) {
      console.error("My Orders Fetch Error:", err);
      setError(err.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate]);

  // Cancel customer order
  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);

      const response = await fetch(
        `${API_BASE}/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        handleAuthError();
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to cancel order."
        );
      }

      // Update order using latest backend response
      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                ...(data.order || {}),
                orderStatus:
                  data.order?.orderStatus || "Cancelled",
              }
            : order
        )
      );

      window.alert(
        data.message || "Order cancelled successfully!"
      );

    } catch (err) {
      console.error("Cancel Order Error:", err);
      window.alert(err.message || "Unable to cancel order.");
    } finally {
      setCancellingId(null);
    }
  };

  // Load orders when token is available
  useEffect(() => {
    fetchMyOrders();
  }, [fetchMyOrders]);

  // Order status colors
  const getStatusColor = (status) => {
    const colors = {
      Placed: "bg-blue-100 text-blue-700",
      Confirmed: "bg-indigo-100 text-indigo-700",
      Preparing: "bg-yellow-100 text-yellow-700",
      "Ready for Pickup": "bg-sky-100 text-sky-700",
      "Out for Delivery": "bg-orange-100 text-orange-700",
      Delivered: "bg-green-100 text-green-700",
      Cancelled: "bg-red-100 text-red-700",
    };

    return colors[status] || "bg-gray-100 text-gray-700";
  };

  // Format order date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50 px-4 py-10">
        <div className="mx-auto max-w-5xl">

          {/* Page Header */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

            <div>
              <p className="font-semibold text-orange-500">
                FoodieExpress
              </p>

              <h1 className="mt-2 text-3xl font-bold text-gray-900">
                My Orders
              </h1>

              <p className="mt-2 text-gray-500">
                View and track all your food orders.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchMyOrders}
              disabled={loading || !token}
              className="flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

          </div>

          {/* Order Count */}
          {!loading && !error && orders.length > 0 && (
            <div className="mb-6 rounded-xl border border-orange-100 bg-orange-50 p-4">
              <p className="font-semibold text-gray-800">
                You have placed {orders.length}{" "}
                {orders.length === 1 ? "order" : "orders"}.
              </p>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="rounded-xl bg-white py-20 text-center shadow-sm">
              <RefreshCw
                size={38}
                className="mx-auto animate-spin text-orange-500"
              />

              <p className="mt-4 text-gray-500">
                Loading your orders...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <XCircle
                size={45}
                className="mx-auto text-red-500"
              />

              <p className="mt-4 font-medium text-red-500">
                {error}
              </p>

              {token ? (
                <button
                  type="button"
                  onClick={fetchMyOrders}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-white transition hover:bg-orange-600"
                >
                  <RefreshCw size={16} />
                  Try Again
                </button>
              ) : (
                <Link
                  to="/login"
                  className="mt-5 inline-block rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-white"
                >
                  Login
                </Link>
              )}
            </div>
          )}

          {/* Empty Orders */}
          {!loading && !error && orders.length === 0 && (
            <div className="rounded-xl bg-white px-6 py-16 text-center shadow-sm">
              <ShoppingBag
                size={55}
                className="mx-auto text-gray-300"
              />

              <h2 className="mt-5 text-xl font-bold text-gray-800">
                No Orders Yet
              </h2>

              <p className="mt-2 text-gray-500">
                You haven't placed any orders yet.
              </p>

              <Link
                to="/foods"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
              >
                Explore Foods
                <ArrowRight size={18} />
              </Link>
            </div>
          )}

          {/* Orders List */}
          {!loading && !error && orders.length > 0 && (
            <div className="space-y-6">

              {orders.map((order) => (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-xl bg-white shadow-sm"
                >

                  {/* Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">

                    <div>
                      <p className="text-sm text-gray-500">
                        Order ID
                      </p>

                      <p className="break-all font-semibold text-gray-800">
                        #{order._id.slice(-8).toUpperCase()}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">
                        Order Date
                      </p>

                      <p className="flex items-center gap-2 font-medium text-gray-700">
                        <Calendar size={16} />
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusColor(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>

                  </div>

                  {/* Ordered Items */}
                  <div className="space-y-4 p-5">

                    {order.items?.map((item, index) => (
                      <div
                        key={item._id || item.foodId || index}
                        className="flex items-center gap-4"
                      >
                        <img
                          src={
                            item.image ||
                            "https://placehold.co/80x80?text=Food"
                          }
                          alt={item.name}
                          className="h-16 w-16 shrink-0 rounded-lg object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold text-gray-800">
                            {item.name}
                          </h3>

                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="text-sm text-gray-500">
                            {item.originalPrice != null &&
                            item.originalPrice > item.price ? (
                              <>
                                <span className="mr-1 line-through">
                                  ₹{Number(item.originalPrice).toLocaleString("en-IN")}
                                </span>
                                <span className="font-semibold text-orange-600">
                                  ₹{Number(item.price).toLocaleString("en-IN")}
                                </span>
                                {Number(item.discount?.amount) > 0 && (
                                  <span className="ml-2 text-xs font-semibold text-emerald-700">
                                    −₹{Number(item.discount.amount).toLocaleString("en-IN")}
                                  </span>
                                )}
                              </>
                            ) : (
                              `₹${Number(item.price).toLocaleString("en-IN")} per item`
                            )}
                          </p>
                        </div>

                        <p className="shrink-0 font-semibold text-gray-800">
                          ₹{Number(item.itemTotal ?? item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                      </div>
                    ))}

                  </div>

                  {/* Order Details */}
                  <div className="border-t bg-gray-50 p-5">

                    <div className="flex flex-wrap justify-between gap-6">

                      {/* Delivery Address */}
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 font-semibold text-gray-700">
                          <MapPin
                            size={17}
                            className="text-orange-500"
                          />
                          Delivery Address
                        </p>

                        <p className="mt-2 text-sm text-gray-600">
                          {[
                            order.customer?.address,
                            order.customer?.city,
                            order.customer?.state,
                            order.customer?.pincode,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                        {order.customer?.area && (
                          <p className="mt-1 text-sm text-gray-500">
                            Area: {order.customer.area}
                          </p>
                        )}
                        {order.orderStatus === "Delivered" &&
                          order.customer?.coordinates?.lat != null &&
                          order.customer?.coordinates?.lng != null && (
                            <div className="mt-4 max-w-md">
                              <p className="mb-2 text-sm font-semibold text-green-700">
                                Your order was delivered to this location.
                              </p>
                              <DeliveryLocationMap
                                location={order.customer.coordinates}
                                readOnly
                                height={220}
                              />
                            </div>
                          )}

                        <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                          <Phone size={15} />
                          {order.customer?.phone}
                        </p>
                      </div>

                      {/* Payment Details */}
                      <div className="text-left sm:text-right">
                        <p className="text-sm text-gray-500">
                          Payment Method
                        </p>

                        <p className="font-semibold text-gray-800">
                          {order.paymentMethod || "COD"}
                        </p>

                        <p className="mt-3 text-sm text-gray-500">
                          Total Amount
                        </p>

                        {Number(order.totalDiscount) > 0 && (
                          <p className="mt-2 text-sm font-semibold text-emerald-700">
                            Discount saved: ₹{Number(order.totalDiscount).toLocaleString("en-IN")}
                          </p>
                        )}
                        <p className="text-xl font-bold text-orange-600">
                          ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                        </p>
                      </div>

                    </div>

                    {/* Bottom Actions */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-5">

                      <span className="text-sm text-gray-500">
                        Payment Status:{" "}
                        <span className="font-semibold text-gray-700">
                          {order.paymentStatus || "Pending"}
                        </span>
                      </span>

                      <div className="flex flex-wrap items-center gap-3">

                        {/* Cancel Order */}
                        {["Placed", "Confirmed"].includes(
                          order.orderStatus
                        ) && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order._id)}
                            disabled={cancellingId === order._id}
                            className="flex items-center gap-2 rounded-lg border border-red-500 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancellingId === order._id ? (
                              <RefreshCw
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <XCircle size={16} />
                            )}

                            {cancellingId === order._id
                              ? "Cancelling..."
                              : "Cancel Order"}
                          </button>
                        )}

                        {/* Track Order */}
                        {order.orderStatus !== "Cancelled" && (
                          <Link
                            to="/track-order"
                            state={{ order }}
                            className="flex items-center gap-2 rounded-lg border border-orange-500 px-4 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-50"
                          >
                            <Package size={16} />
                            Track Order
                          </Link>
                        )}

                      </div>
                    </div>

                  </div>

                </article>
              ))}

            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
};

export default MyOrders;
