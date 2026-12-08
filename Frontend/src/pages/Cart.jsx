
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShoppingCart,
  ShieldCheck,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useCart } from "../context/CartContext";
import { getFoodPricing } from "../utils/discounts";

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    cartOriginalTotal,
    cartDiscount,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // Remove individual item
  const handleRemove = (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${name} from your cart?`
    );

    if (confirmed) {
      removeFromCart(id);
    }
  };

  // Clear complete cart
  const handleClearCart = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear your entire cart?"
    );

    if (confirmed) {
      clearCart();
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-orange-50 px-4 py-10 sm:px-5 sm:py-12">

        <div className="mx-auto max-w-6xl">

          {/* Page Heading */}
          <div className="mb-9">

            <Link
              to="/foods"
              className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-orange-500"
            >
              <ArrowLeft size={18} />
              Continue Shopping
            </Link>

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                  My Shopping Cart
                </h1>

                <p className="mt-2 text-gray-500">
                  Review your selected delicious foods.
                </p>
              </div>

              {cartItems.length > 0 && (
                <div className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600">
                  {cartCount} Items
                </div>
              )}

            </div>
          </div>

          {cartItems.length === 0 ? (

            /* Empty Cart */
            <div className="rounded-3xl bg-white px-5 py-16 text-center shadow-sm sm:py-20">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100">
                <ShoppingBag
                  size={45}
                  className="text-orange-500"
                />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-gray-900">
                Your Cart is Empty
              </h2>

              <p className="mx-auto mt-3 max-w-md text-gray-500">
                Looks like you haven't added anything to your cart yet.
                Explore our delicious menu and find something you love.
              </p>

              <Link
                to="/foods"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600"
              >
                <ShoppingCart size={19} />
                Explore Foods
              </Link>

            </div>

          ) : (

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">

              {/* Cart Items */}
              <div className="space-y-5 lg:col-span-2">

                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col gap-5 rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:p-5"
                  >

                    {/* Food Image */}
                    <div className="h-48 w-full shrink-0 overflow-hidden rounded-xl bg-orange-50 sm:h-32 sm:w-32">

                      <img
                        src={
                          item.image ||
                          "https://placehold.co/400x400?text=Food"
                        }
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />

                    </div>

                    {/* Food Information */}
                    <div className="flex flex-1 flex-col">

                      <div className="flex items-start justify-between gap-3">

                        <div>

                          <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
                            {item.name}
                          </h2>

                          <p className="mt-1 text-sm text-gray-500">
                            {item.category}
                          </p>

                          {/* Veg / Non-Veg */}
                          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-xs font-semibold text-gray-600">

                            <span
                              className={`h-2.5 w-2.5 rounded-sm border-2 ${
                                item.type === "Veg"
                                  ? "border-green-600 bg-green-600"
                                  : "border-red-600 bg-red-600"
                              }`}
                            />

                            {item.type || "Food"}

                          </span>

                        </div>

                        {/* Remove Button */}
                        <button
                          onClick={() =>
                            handleRemove(item._id, item.name)
                          }
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                          title="Remove item"
                        >
                          <Trash2 size={19} />
                        </button>

                      </div>

                      {/* Price */}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {getFoodPricing(item).isEligible && (
                          <span className="text-sm text-gray-400 line-through">
                            ₹{getFoodPricing(item).originalPrice.toLocaleString("en-IN")}
                          </span>
                        )}
                        <span className="font-bold text-orange-600">
                          ₹{getFoodPricing(item).finalPrice.toLocaleString("en-IN")}
                          <span className="text-xs font-normal text-gray-500"> / item</span>
                        </span>
                        {getFoodPricing(item).isEligible && (
                          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                            {getFoodPricing(item).label}
                          </span>
                        )}
                      </div>

                      {/* Quantity and Item Total */}
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-1.5">

                          <button
                            onClick={() => decreaseQuantity(item._id)}
                            className="rounded-lg bg-orange-50 p-2 text-orange-600 transition hover:bg-orange-100"
                            title="Decrease quantity"
                          >
                            <Minus size={16} />
                          </button>

                          <span className="min-w-6 text-center font-bold text-gray-800">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => increaseQuantity(item._id)}
                            className="rounded-lg bg-orange-50 p-2 text-orange-600 transition hover:bg-orange-100"
                            title="Increase quantity"
                          >
                            <Plus size={16} />
                          </button>

                        </div>

                        {/* Item Total */}
                        <div className="text-right">

                          <p className="text-xs text-gray-500">
                            Item Total
                          </p>

                          <p className="mt-1 text-lg font-bold text-gray-900">
                            ₹{(getFoodPricing(item).finalPrice * item.quantity).toLocaleString("en-IN")}
                          </p>

                        </div>

                      </div>

                    </div>

                  </div>
                ))}

                {/* Clear Cart */}
                <div className="flex justify-end pt-2">

                  <button
                    onClick={handleClearCart}
                    className="inline-flex items-center gap-2 font-semibold text-red-500 transition hover:text-red-700"
                  >
                    <Trash2 size={17} />
                    Clear Entire Cart
                  </button>

                </div>

              </div>

              {/* Order Summary */}
              <div className="h-fit rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-24">

                <h2 className="mb-6 text-xl font-bold text-gray-900">
                  Order Summary
                </h2>

                {/* Total Items */}
                <div className="mb-5 flex justify-between">
                  <span className="text-gray-600">
                    Total Items
                  </span>

                  <span className="font-semibold text-gray-900">
                    {cartCount}
                  </span>
                </div>

                {/* Subtotal */}
                <div className="mb-5 flex justify-between">
                  <span className="text-gray-600">
                    Subtotal
                  </span>

                  <span className="font-semibold text-gray-900">
                    ₹{cartOriginalTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                {cartDiscount > 0 && (
                  <div className="mb-5 flex justify-between text-emerald-700">
                    <span>Total Discount</span>
                    <span className="font-semibold">
                      −₹{cartDiscount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                <div className="mb-5 flex justify-between">
                  <span className="text-gray-600">Discounted Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{cartTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Delivery Fee */}
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="text-gray-600">
                    Delivery Fee
                  </span>

                  <span className="text-right text-sm text-gray-500">
                    Calculated at checkout
                  </span>
                </div>

                <div className="my-5 border-t border-dashed border-gray-200" />

                {/* Total */}
                <div className="flex items-center justify-between">

                  <span className="text-lg font-bold text-gray-900">
                    Total
                  </span>

                  <span className="text-2xl font-bold text-orange-500">
                    ₹{cartTotal}
                  </span>

                </div>

                {/* Checkout Button */}
                <Link
                  to="/checkout"
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
                >
                  Proceed to Checkout
                  <ShoppingBag size={19} />
                </Link>

                {/* Continue Shopping */}
                <Link
                  to="/foods"
                  className="mt-3 block w-full rounded-xl border border-orange-200 py-3 text-center font-semibold text-orange-600 transition hover:bg-orange-50"
                >
                  Continue Shopping
                </Link>

                {/* Payment Information */}
                <div className="mt-6 flex items-start gap-3 rounded-xl bg-green-50 p-4">

                  <ShieldCheck
                    size={22}
                    className="shrink-0 text-green-600"
                  />

                  <div>
                    <p className="text-sm font-bold text-green-700">
                      Cash on Delivery Available
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-green-600">
                      Pay for your order when it arrives at your doorstep.
                    </p>
                  </div>

                </div>

                <p className="mt-4 text-center text-xs text-gray-400">
                  Delivery charges, if applicable, will be calculated at checkout.
                </p>

              </div>

            </div>
          )}

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Cart;
