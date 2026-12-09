
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Search,
  MapPin,
  Phone,
  CheckCircle,
  Truck,
  XCircle,
  Package,
  RefreshCw,
  ChefHat,
  CalendarDays,
  Clock3,
  Radio,
  Store,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";
import DeliveryLocationMap from "../components/maps/DeliveryLocationMap";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

function OrderTracking() {
  const location = useLocation();
  const { token, isLoggedIn } = useAuth();

  const [orderId, setOrderId] = useState(
    () => location.state?.order?._id || ""
  );
  const [phone, setPhone] = useState(
    () => location.state?.order?.customer?.phone || ""
  );

  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [liveConnection, setLiveConnection] = useState("idle");
  const [liveError, setLiveError] = useState("");

  // Fetch order details
  const handleTrackOrder = async (e) => {
    if (e) e.preventDefault();

    setError("");
    setLiveConnection("idle");
    setLiveError("");

    const cleanOrderId = orderId.trim();
    const cleanPhone = phone.trim();

    if (!cleanOrderId) {
      setError("Please enter your Order ID.");
      return;
    }

    // Guest customers must provide their phone number
    if (!isLoggedIn && !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setLoading(true);
      setLiveConnection("connecting");

      let url = `${API_BASE_URL}/api/orders/${encodeURIComponent(cleanOrderId)}/tracking`;
      const headers = {
        "Content-Type": "application/json",
      };

      if (isLoggedIn && token) {
        headers.Authorization = `Bearer ${token}`;
      } else {
        url += `?phone=${encodeURIComponent(cleanPhone)}`;
      }

      const response = await fetch(url, {
        method: "GET",
        headers,
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to find your order.");
      }

      if (!data.order) {
        throw new Error("Order details not found.");
      }

      setOrder(data.order);
      setSearched(true);
      setLiveError("");
      setLiveConnection("connecting");
    } catch (err) {
      console.error("Order Tracking Error:", err);
      setOrder(null);
      setSearched(false);
      setLiveConnection("idle");
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const activeOrderId = order?._id;

  useEffect(() => {
    if (!searched || !activeOrderId) {
      return undefined;
    }

    const socket = io(API_BASE_URL, {
      auth: token ? { token } : {},
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
    });

    socket.on("connect", () => {
      setLiveConnection("connected");
      const request = { orderId: activeOrderId };

      if (!isLoggedIn) request.phone = phone.trim();

      socket.emit("tracking:join", request, (acknowledgement) => {
        if (!acknowledgement?.success) {
          setLiveConnection("disconnected");
          setLiveError(
            acknowledgement?.message || "Unable to receive live updates."
          );
        } else {
          setLiveError("");
        }
      });
    });

    socket.on("order:tracking:update", (update) => {
      if (String(update.orderId) !== String(activeOrderId)) return;

      setOrder((previousOrder) => {
        if (!previousOrder) return previousOrder;

        return {
          ...previousOrder,
          ...(update.orderStatus
            ? { orderStatus: update.orderStatus }
            : {}),
          tracking: {
            ...(previousOrder.tracking || {}),
            ...(update.tracking || {}),
          },
        };
      });
    });

    socket.on("disconnect", () => {
      setLiveConnection("disconnected");
    });

    socket.on("connect_error", (socketError) => {
      console.error("Order tracking socket error:", socketError.message);
      setLiveConnection("disconnected");
      setLiveError(
        "Live updates disconnected. The page will reconnect automatically."
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [activeOrderId, isLoggedIn, phone, searched, token]);

  // Order status steps
  const statusSteps = [
    {
      status: "Placed",
      name: "Order Placed",
      description: "Your order has been received.",
      icon: CheckCircle,
    },
    {
      status: "Confirmed",
      name: "Order Confirmed",
      description: "Restaurant has confirmed your order.",
      icon: CheckCircle,
    },
    {
      status: "Preparing",
      name: "Preparing Food",
      description: "Your delicious food is being prepared.",
      icon: ChefHat,
    },
    {
      status: "Ready for Pickup",
      name: "Ready for Pickup",
      description: "Your order is packed and ready for the delivery partner.",
      icon: Package,
    },
    {
      status: "Out for Delivery",
      name: "Out for Delivery",
      description: "Your order is on the way.",
      icon: Truck,
    },
    {
      status: "Delivered",
      name: "Delivered",
      description: "Your order has been delivered. Enjoy your meal!",
      icon: Package,
    },
  ];

  const currentStatus = statusSteps.findIndex(
    (step) => step.status === order?.orderStatus
  );

  const isCancelled = order?.orderStatus === "Cancelled";
  const connectionLabel = {
    idle: "Not connected",
    connecting: "Connecting to live tracking",
    connected: "Live updates connected",
    disconnected: "Reconnecting to live tracking",
  }[liveConnection];

  const deliveryMessage =
    order?.orderStatus === "Out for Delivery"
      ? "Your order is on the way."
      : order?.orderStatus === "Delivered"
        ? "Your order has been delivered."
        : order?.orderStatus === "Cancelled"
          ? "This order has been cancelled."
          : "We’ll keep you updated as your order progresses.";

  const etaDate = order?.tracking?.estimatedDeliveryAt
    ? new Date(order.tracking.estimatedDeliveryAt)
    : null;

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-orange-50 px-4 py-12 sm:px-5">
        <div className="mx-auto max-w-4xl">

          {/* Page Heading */}
          <div className="mb-10 text-center">
            <p className="font-semibold text-orange-500">
              FoodieExpress
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Track Your Order
            </h1>

            <p className="mt-3 text-gray-500">
              Check your order status and delivery progress.
            </p>
          </div>

          {/* Tracking Form */}
          <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <form onSubmit={handleTrackOrder}>
              <div className="space-y-5">

                {/* Order ID */}
                <div>
                  <label
                    htmlFor="orderId"
                    className="mb-2 block font-semibold text-gray-700"
                  >
                    Order ID
                  </label>

                  <input
                    id="orderId"
                    type="text"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    placeholder="Enter your Order ID"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                {/* Mobile Number - Guest Only */}
                {!isLoggedIn && (
                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-2 block font-semibold text-gray-700"
                    >
                      Registered Mobile Number
                    </label>

                    <div className="relative">
                      <Phone
                        size={19}
                        className="absolute left-3 top-3.5 text-gray-400"
                      />

                      <input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) =>
                          setPhone(
                            e.target.value.replace(/\D/g, "").slice(0, 10)
                          )
                        }
                        placeholder="Enter 10-digit mobile number"
                        inputMode="numeric"
                        maxLength={10}
                        required
                        className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                      />
                    </div>
                  </div>
                )}

                {/* Login Information */}
                {isLoggedIn && (
                  <div className="rounded-xl border border-green-100 bg-green-50 p-4">
                    <p className="text-sm font-medium text-green-700">
                      You are logged in. Your order will be verified using
                      your account.
                    </p>
                  </div>
                )}
              </div>

              {/* Error */}
              {error && (
                <p
                  role="alert"
                  className="mt-5 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {/* Search Button */}
              <button
                type="submit"
                disabled={loading}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <RefreshCw size={19} className="animate-spin" />
                    Searching Order...
                  </>
                ) : (
                  <>
                    <Search size={20} />
                    Track Order
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order Details */}
          {searched && order && (
            <div className="mt-8 space-y-6">

              <section className="overflow-hidden rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-orange-600">
                      <Truck size={15} />
                      Live order tracking
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold text-gray-900 sm:text-2xl">
                      {deliveryMessage}
                    </h2>
                    <p className="mt-1 break-all text-xs text-gray-500">
                      Order #{order._id}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                        liveConnection === "connected"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      <Radio size={14} />
                      {connectionLabel}
                    </span>
                  </div>
                </div>

                {liveError && (
                  <p
                    role="status"
                    className="mb-3 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-800"
                  >
                    {liveError}
                  </p>
                )}

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-gray-50 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Restaurant
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-gray-900">
                      <Store size={16} className="shrink-0 text-orange-500" />
                      <span className="truncate">
                        {order.tracking?.restaurantStops
                          ?.map((stop) => stop.name)
                          .filter(Boolean)
                          .join(", ") || "Restaurant details unavailable"}
                      </span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-orange-50/80 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Estimated delivery
                    </p>
                    <p className="mt-1 flex items-center gap-2 font-bold text-gray-900">
                      <Clock3 size={17} className="text-orange-500" />
                      {etaDate && !Number.isNaN(etaDate.getTime())
                        ? etaDate.toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Estimate pending"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-gray-50 p-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Delivery address
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-900">
                      {order.customer?.address}, {order.customer?.city}
                    </p>
                  </div>
                </div>
              </section>

              {/* Order Status Card */}
              <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm text-gray-500">
                      Order ID
                    </p>

                    <h2 className="mt-1 break-all font-bold text-gray-900">
                      {order._id}
                    </h2>
                  </div>

                  <span
                    className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${
                      isCancelled
                        ? "bg-red-100 text-red-600"
                        : order.orderStatus === "Delivered"
                          ? "bg-green-100 text-green-600"
                          : "bg-orange-100 text-orange-600"
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>

                {/* Order Progress Heading */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
                  <h3 className="text-lg font-bold text-gray-900">
                    Order Progress
                  </h3>

                  <button
                    type="button"
                    onClick={handleTrackOrder}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border border-orange-500 px-4 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={16}
                      className={loading ? "animate-spin" : ""}
                    />

                    {loading ? "Refreshing..." : "Refresh Status"}
                  </button>
                </div>

                {/* Cancelled Status */}
                {isCancelled ? (
                  <div className="mt-6 rounded-xl bg-red-50 p-6 text-center">
                    <XCircle
                      size={48}
                      className="mx-auto text-red-500"
                    />

                    <h3 className="mt-3 text-xl font-bold text-red-600">
                      Order Cancelled
                    </h3>

                    <p className="mt-2 text-sm text-red-500">
                      This order has been cancelled and will not be delivered.
                    </p>
                  </div>
                ) : currentStatus === -1 ? (
                  <div className="mt-6 rounded-xl bg-yellow-50 p-5 text-center">
                    <p className="font-semibold text-yellow-700">
                      Unknown Order Status
                    </p>

                    <p className="mt-2 text-sm text-yellow-600">
                      Please contact support for more information.
                    </p>
                  </div>
                ) : (
                  /* Order Timeline */
                  <div className="mt-8">
                    {statusSteps.map((step, index) => {
                      const Icon = step.icon;

                      const completed = currentStatus > index;
                      const active = currentStatus === index;
                      const pending = currentStatus < index;

                      return (
                        <div
                          key={step.name}
                          className="relative flex gap-5 pb-9 last:pb-0"
                        >
                          {/* Vertical Line */}
                          {index !== statusSteps.length - 1 && (
                            <div
                              className={`absolute left-6 top-12 h-full w-1 ${
                                completed
                                  ? "bg-green-500"
                                  : "bg-gray-200"
                              }`}
                            />
                          )}

                          {/* Status Icon */}
                          <div
                            className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                              completed
                                ? "bg-green-100 text-green-600"
                                : active
                                  ? "bg-orange-100 text-orange-600 ring-4 ring-orange-50"
                                  : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            <Icon size={23} />
                          </div>

                          {/* Status Details */}
                          <div className="flex-1 pt-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4
                                className={`font-bold ${
                                  completed
                                    ? "text-green-600"
                                    : active
                                      ? "text-orange-600"
                                      : "text-gray-400"
                                }`}
                              >
                                {step.name}
                              </h4>

                              {active && (
                                <span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-600">
                                  Current Status
                                </span>
                              )}

                              {completed && (
                                <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-600">
                                  Completed
                                </span>
                              )}
                            </div>

                            <p className="mt-1 text-sm text-gray-500">
                              {step.description}
                            </p>

                            {pending && (
                              <p className="mt-1 text-xs text-gray-400">
                                Pending
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Ordered Items */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="mb-5 text-xl font-bold text-gray-900">
                  Ordered Items
                </h3>

                <div className="space-y-4">
                  {order.items?.map((item, index) => (
                    <div
                      key={item._id || item.foodId || index}
                      className="flex items-center gap-4 border-b border-gray-100 pb-4"
                    >
                      <img
                        src={
                          item.image ||
                          "https://placehold.co/100x100?text=Food"
                        }
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-gray-900">
                          {item.name}
                        </p>

                        <p className="text-sm text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        {item.originalPrice != null &&
                          item.originalPrice > item.price && (
                            <p className="text-xs text-gray-400 line-through">
                              ₹{(Number(item.originalPrice) * item.quantity).toLocaleString("en-IN")}
                            </p>
                          )}
                        <p className="font-bold text-gray-900">
                          ₹{Number(item.itemTotal ?? item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex justify-between text-lg font-bold">
                  <span>Total Amount</span>

                  <span className="text-orange-500">
                    ₹{order.totalAmount}
                  </span>
                </div>
                {Number(order.totalDiscount) > 0 && (
                  <div className="mt-2 flex justify-between text-sm font-semibold text-emerald-700">
                    <span>Total Discount</span>
                    <span>−₹{Number(order.totalDiscount).toLocaleString("en-IN")}</span>
                  </div>
                )}
              </div>

              {/* Delivery Details */}
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="mb-5 text-xl font-bold text-gray-900">
                  Delivery Details
                </h3>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="shrink-0 text-orange-500" />

                    <div>
                      <p className="font-semibold text-gray-900">
                        {order.customer?.name}
                      </p>

                      <p className="text-sm text-gray-500">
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
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="shrink-0 text-orange-500" />

                    <p className="text-gray-600">
                      {order.customer?.phone}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <CalendarDays className="shrink-0 text-orange-500" />

                    <p className="text-gray-600">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                {order.customer?.coordinates?.lat != null &&
                  order.customer?.coordinates?.lng != null && (
                    <div className="mt-5">
                      {order.orderStatus === "Delivered" && (
                        <p className="mb-2 text-sm font-semibold text-green-700">
                          Your order was delivered to this location.
                        </p>
                      )}
                      <DeliveryLocationMap
                        location={order.customer.coordinates}
                        readOnly
                        height={240}
                      />
                    </div>
                  )}

                {/* Payment Information */}
                <div className="mt-6 border-t pt-5">
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Payment Method
                    </span>

                    <span className="font-semibold text-gray-900">
                      {order.paymentMethod || "COD"}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between gap-3">
                    <span className="text-gray-500">
                      Payment Status
                    </span>

                    <span className="font-semibold text-orange-500">
                      {order.paymentStatus || "Pending"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Links */}
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-center">
            <Link
              to="/my-orders"
              className="font-semibold text-orange-500 hover:underline"
            >
              My Orders
            </Link>

            <Link
              to="/foods"
              className="font-semibold text-orange-500 hover:underline"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

export default OrderTracking;
