
import { Link, useLocation } from "react-router-dom";
import {
    CheckCircle,
    Package,
    MapPin,
    Phone,
    ShoppingBag,
    Copy,
    CalendarDays,
    CreditCard,
    ArrowRight,
    ShieldCheck,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import DeliveryLocationMap from "../components/maps/DeliveryLocationMap";

function OrderSuccess() {
    const location = useLocation();
    const order = location.state?.order;

    // Copy Order ID
    const handleCopyOrderId = async () => {
        try {
            await navigator.clipboard.writeText(order._id);
            alert("Order ID copied successfully!");
        } catch (error) {
            console.error("Copy Error:", error);
            alert("Unable to copy Order ID.");
        }
    };

    // Format Order Date
    const formatDate = (date) => {
        if (!date) return "Just now";

        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // If order data is unavailable
    if (!order) {
        return (
            <>
                <Navbar />

                <main className="flex min-h-screen items-center justify-center bg-orange-50 px-5">

                    <div className="w-full max-w-md rounded-2xl bg-white p-10 text-center shadow-sm">

                        <ShoppingBag
                            size={60}
                            className="mx-auto text-orange-400"
                        />

                        <h1 className="mt-5 text-2xl font-bold text-gray-900">
                            No Order Information Found
                        </h1>

                        <p className="mt-3 text-gray-500">
                            Order details are not available. Please check your orders
                            or place a new order.
                        </p>

                        <Link
                            to="/foods"
                            className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
                        >
                            Explore Foods
                        </Link>

                    </div>

                </main>

                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-orange-50 px-4 py-12 sm:px-5">

                <div className="mx-auto max-w-3xl">

                    {/* Success Message */}
                    <div className="rounded-3xl bg-white p-7 text-center shadow-sm sm:p-10">

                        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50">
                            <CheckCircle
                                size={65}
                                className="text-green-500"
                            />
                        </div>

                        <p className="mt-6 font-semibold text-green-600">
                            Order Confirmed!
                        </p>

                        <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
                            Order Placed Successfully!
                        </h1>

                        <p className="mx-auto mt-4 max-w-lg leading-relaxed text-gray-500">
                            Thank you for ordering with FoodieExpress.
                            Your order has been received and is being processed.
                        </p>

                        {/* Order ID */}
                        <div className="mx-auto mt-7 max-w-md rounded-2xl border border-green-100 bg-green-50 p-5">

                            <p className="text-sm font-semibold text-green-700">
                                Your Order ID
                            </p>

                            <div className="mt-2 flex items-center justify-center gap-3">

                                <p className="break-all font-bold text-gray-900">
                                    {order._id}
                                </p>

                                <button
                                    onClick={handleCopyOrderId}
                                    title="Copy Order ID"
                                    className="shrink-0 rounded-lg bg-white p-2 text-green-600 shadow-sm transition hover:bg-green-100"
                                >
                                    <Copy size={17} />
                                </button>

                            </div>

                        </div>

                    </div>

                    {/* Order Status and Date */}
                    <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">

                            <div className="rounded-xl bg-orange-100 p-3">
                                <Package
                                    size={25}
                                    className="text-orange-500"
                                />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Order Status
                                </p>

                                <p className="mt-1 font-bold text-gray-900">
                                    {order.orderStatus || "Placed"}
                                </p>
                            </div>

                        </div>

                        <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">

                            <div className="rounded-xl bg-blue-50 p-3">
                                <CalendarDays
                                    size={25}
                                    className="text-blue-500"
                                />
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">
                                    Order Date
                                </p>

                                <p className="mt-1 font-bold text-gray-900">
                                    {formatDate(order.createdAt)}
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* Order Details */}
                    <div className="mt-7 rounded-2xl bg-white p-6 shadow-sm sm:p-7">

                        <h2 className="mb-6 text-xl font-bold text-gray-900">
                            Order Details
                        </h2>

                        {/* Ordered Foods */}
                        <h3 className="mb-4 font-bold text-gray-800">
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

                                        <p className="mt-1 text-sm text-gray-500">
                                            Quantity: {item.quantity}
                                        </p>
                                        {item.originalPrice != null &&
                                            item.originalPrice > item.price && (
                                                <p className="mt-1 text-sm">
                                                    <span className="mr-2 text-gray-400 line-through">
                                                        ₹{Number(item.originalPrice).toLocaleString("en-IN")}
                                                    </span>
                                                    <span className="font-semibold text-orange-600">
                                                        ₹{Number(item.price).toLocaleString("en-IN")} each
                                                    </span>
                                                </p>
                                            )}

                                    </div>

                                    <p className="shrink-0 font-bold text-gray-900">
                                        ₹{Number(item.itemTotal ?? item.price * item.quantity).toLocaleString("en-IN")}
                                    </p>

                                </div>
                            ))}

                        </div>

                        {/* Delivery Information */}
                        <div className="mt-7 border-t border-gray-100 pt-6">

                            <h3 className="mb-5 font-bold text-gray-800">
                                Delivery Information
                            </h3>

                            <div className="space-y-5">

                                <div className="flex items-start gap-3">

                                    <MapPin
                                        className="mt-1 shrink-0 text-orange-500"
                                        size={21}
                                    />

                                    <div>
                                        <p className="font-semibold text-gray-900">
                                            {order.customer?.name}
                                        </p>

                                        <p className="mt-1 text-sm leading-relaxed text-gray-500">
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

                                    <Phone
                                        className="shrink-0 text-orange-500"
                                        size={20}
                                    />

                                    <p className="text-gray-600">
                                        {order.customer?.phone}
                                    </p>

                                </div>

                                {order.customer?.coordinates?.lat != null &&
                                    order.customer?.coordinates?.lng != null && (
                                        <div className="mt-6">
                                            <h4 className="mb-3 font-semibold text-gray-800">
                                                Confirmed Delivery Location
                                            </h4>
                                            <DeliveryLocationMap
                                                location={order.customer.coordinates}
                                                readOnly
                                                height={240}
                                            />
                                            <p className="mt-2 font-mono text-xs text-gray-500">
                                                {Number(order.customer.coordinates.lat).toFixed(6)},{" "}
                                                {Number(order.customer.coordinates.lng).toFixed(6)}
                                            </p>
                                        </div>
                                    )}

                            </div>

                        </div>

                        {/* Payment Information */}
                        <div className="mt-7 border-t border-gray-100 pt-6">

                            <h3 className="mb-5 font-bold text-gray-800">
                                Payment Information
                            </h3>

                            <div className="space-y-4">

                                <div className="flex items-center justify-between gap-3">
                                    <span className="flex items-center gap-2 text-gray-500">
                                        <CreditCard size={18} />
                                        Payment Method
                                    </span>

                                    <span className="font-semibold text-gray-900">
                                        {order.paymentMethod || "COD"}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-gray-500">
                                        Payment Status
                                    </span>

                                    <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-600">
                                        {order.paymentStatus || "Pending"}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-gray-500">
                                        Delivery Fee
                                    </span>

                                    <span className="font-semibold text-gray-900">
                                        ₹{order.deliveryFee ?? 0}
                                    </span>
                                </div>

                                {Number(order.totalDiscount) > 0 && (
                                    <div className="flex items-center justify-between gap-3 text-emerald-700">
                                        <span>Total Discount</span>
                                        <span className="font-semibold">
                                            −₹{Number(order.totalDiscount).toLocaleString("en-IN")}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center justify-between border-t border-gray-100 pt-5 text-lg font-bold">

                                    <span className="text-gray-900">
                                        Total Amount
                                    </span>

                                    <span className="text-2xl text-orange-500">
                                        ₹{order.totalAmount}
                                    </span>

                                </div>

                            </div>

                        </div>

                        {/* COD Message */}
                        <div className="mt-6 flex items-start gap-3 rounded-xl bg-green-50 p-4">

                            <ShieldCheck
                                size={22}
                                className="shrink-0 text-green-600"
                            />

                            <div>
                                <p className="font-semibold text-green-700">
                                    Cash on Delivery
                                </p>

                                <p className="mt-1 text-sm text-green-600">
                                    Please keep the payment ready when your order arrives.
                                </p>
                            </div>

                        </div>

                    </div>

                    {/* Action Buttons */}
                    <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <Link
                            to="/track-order"
                            state={{ order }}
                            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 font-semibold text-white transition hover:bg-orange-600"
                        >
                            <Package size={19} />
                            Track Your Order
                            <ArrowRight size={18} />
                        </Link>

                        <Link
                            to="/foods"
                            className="flex items-center justify-center gap-2 rounded-xl border border-orange-500 py-4 font-semibold text-orange-500 transition hover:bg-orange-50"
                        >
                            <ShoppingBag size={19} />
                            Order More Food
                        </Link>

                    </div>

                    <Link
                        to="/"
                        className="mt-5 block text-center font-semibold text-gray-500 transition hover:text-orange-500"
                    >
                        Back to Home
                    </Link>

                </div>

            </main>

            <Footer />
        </>
    );
}

export default OrderSuccess;
