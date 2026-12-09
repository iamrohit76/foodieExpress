
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Phone,
  User,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { getFoodPricing } from "../utils/discounts";
import DeliveryLocationMap from "../components/maps/DeliveryLocationMap";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

function Checkout() {
  const {
    cartItems,
    cartTotal,
    cartOriginalTotal,
    cartDiscount,
    cartCount,
    clearCart,
  } = useCart();

  const { customer, token } = useAuth();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: customer?.name || "",
    phone: customer?.phone || "",
    address: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLocationChange = (location) => {
    const coordinatesChanged =
      !selectedLocation ||
      selectedLocation.lat !== location.lat ||
      selectedLocation.lng !== location.lng;
    setSelectedLocation(location);
    setLocationConfirmed(false);
    setFormData((previous) => ({
      ...previous,
      ...(coordinatesChanged
        ? { address: "", area: "", city: "", state: "", pincode: "" }
        : {}),
      ...(location.address !== undefined
        ? { address: location.address }
        : {}),
      ...(location.area !== undefined ? { area: location.area } : {}),
      ...(location.city !== undefined ? { city: location.city } : {}),
      ...(location.state !== undefined ? { state: location.state } : {}),
      ...(location.pincode !== undefined
        ? { pincode: location.pincode }
        : {}),
    }));
    setError("");
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    let updatedValue = value;

    // Accept only digits in phone and pincode
    if (name === "phone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "pincode") {
      updatedValue = value.replace(/\D/g, "").slice(0, 6);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: updatedValue,
    }));

    if (["address", "area", "city", "state", "pincode"].includes(name)) {
      setLocationConfirmed(false);
    }
    setError("");
  };

  // Validate delivery details
  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Please enter your full name.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      return "Please enter a valid 10-digit mobile number.";
    }

    if (!formData.address.trim()) {
      return "Please enter your complete address.";
    }

    if (!formData.city.trim()) {
      return "Please enter your city.";
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      return "Please enter a valid 6-digit PIN code.";
    }

    if (!formData.state.trim()) {
      return "Please enter your state.";
    }

    if (!selectedLocation) {
      return "Please select your delivery location on the map.";
    }

    if (!locationConfirmed) {
      return "Please confirm your delivery location before placing the order.";
    }

    return "";
  };

  // Place Order
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);

      // Prepare request headers
      const headers = {
        "Content-Type": "application/json",
      };

      // Send customer token if logged in
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          customer: {
            name: formData.name.trim(),
            phone: formData.phone,
            address: formData.address.trim(),
            area: formData.area.trim(),
            city: formData.city.trim(),
            state: formData.state.trim(),
            pincode: formData.pincode,
            coordinates: {
              lat: selectedLocation.lat,
              lng: selectedLocation.lng,
            },
          },

          items: cartItems.map((item) => ({
            foodId: item._id,
            quantity: item.quantity,
          })),

          paymentMethod: "COD",
        }),
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          data.message || "Your session is invalid. Please login again."
        );
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to place order.");
      }

      if (!data.order || !data.order._id) {
        throw new Error("Order confirmation details were not received.");
      }

      // Save order before clearing cart
      const savedOrder = data.order;

      // Clear cart only after successful order placement
      clearCart();

      // Navigate to order success page
      navigate("/order-success", {
        replace: true,
        state: {
          order: savedOrder,
        },
      });

    } catch (error) {
      console.error("Order Error:", error);

      setError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-orange-50 px-4 py-10 sm:px-8">

        <div className="mx-auto max-w-7xl">

          {/* Page Heading */}
          <div className="mb-8">

            <Link
              to="/cart"
              className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-orange-500"
            >
              <ArrowLeft size={18} />
              Back to Cart
            </Link>

            <p className="font-semibold text-orange-500">
              Almost There!
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
              Checkout
            </h1>

            <p className="mt-2 text-gray-500">
              Enter your delivery details and select a delivery point to complete your order.
            </p>

          </div>

          {cartItems.length === 0 ? (

            /* Empty Cart */
            <div className="rounded-2xl bg-white p-10 text-center shadow-sm">

              <ShoppingBag
                size={55}
                className="mx-auto text-orange-400"
              />

              <h2 className="mt-5 text-2xl font-bold text-gray-900">
                Your Cart is Empty
              </h2>

              <p className="mt-3 text-gray-500">
                Add some delicious food before checkout.
              </p>

              <Link
                to="/foods"
                className="mt-6 inline-block rounded-xl bg-orange-500 px-7 py-3 font-semibold text-white transition hover:bg-orange-600"
              >
                Explore Foods
              </Link>

            </div>

          ) : (

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 xl:gap-8">

              {/* Delivery Form */}
              <div className="min-w-0 lg:col-span-2">

                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl bg-white p-6 shadow-sm sm:p-8"
                >

                  {/* Delivery Information */}
                  <div className="mb-7 flex items-center gap-3">

                    <div className="rounded-xl bg-orange-100 p-3">
                      <MapPin className="text-orange-500" />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        Delivery Information
                      </h2>

                      <p className="text-sm text-gray-500">
                        Where should we deliver your food?
                      </p>
                    </div>

                  </div>

                  <div className="mb-7 space-y-4">
                    <DeliveryLocationMap
                      location={selectedLocation}
                      onLocationChange={handleLocationChange}
                    />

                    <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                      <h3 className="font-semibold text-gray-900">
                        Selected Delivery Location
                      </h3>
                      {selectedLocation ? (
                        <>
                          <dl className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                            <div className="sm:col-span-2">
                              <dt className="text-gray-500">Full address</dt>
                              <dd className="font-medium text-gray-800">
                                {formData.address || "Address not available"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-gray-500">Area / locality</dt>
                              <dd className="font-medium text-gray-800">
                                {formData.area || "Not available"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-gray-500">City</dt>
                              <dd className="font-medium text-gray-800">
                                {formData.city || "Not available"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-gray-500">State</dt>
                              <dd className="font-medium text-gray-800">
                                {formData.state || "Not available"}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-gray-500">PIN code</dt>
                              <dd className="font-medium text-gray-800">
                                {formData.pincode || "Not available"}
                              </dd>
                            </div>
                            <div className="sm:col-span-2">
                              <dt className="text-gray-500">Coordinates</dt>
                              <dd className="font-mono text-xs text-gray-700">
                                {Number(selectedLocation.lat).toFixed(6)},{" "}
                                {Number(selectedLocation.lng).toFixed(6)}
                              </dd>
                            </div>
                          </dl>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                !formData.address.trim() ||
                                !formData.city.trim() ||
                                !formData.state.trim() ||
                                !/^\d{6}$/.test(formData.pincode)
                              ) {
                                setError(
                                  "Complete the address, city, state, and PIN code before confirming."
                                );
                                setLocationConfirmed(false);
                                return;
                              }
                              setError("");
                              setLocationConfirmed(true);
                            }}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
                          >
                            <CheckCircle2 size={18} />
                            Confirm Delivery Location
                          </button>
                          {locationConfirmed && (
                            <p
                              role="status"
                              className="mt-3 flex items-center gap-2 text-sm font-medium text-green-700"
                            >
                              <CheckCircle2 size={17} />
                              Your delivery location has been selected successfully.
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="mt-1 text-sm text-gray-600">
                          Search for an address, use your current location, or
                          click the map to select your delivery point.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-5">

                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor="name"
                        className="mb-2 block font-medium text-gray-700"
                      >
                        Full Name
                      </label>

                      <div className="relative">
                        <User
                          size={19}
                          className="absolute left-3 top-3.5 text-gray-400"
                        />

                        <input
                          id="name"
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter your full name"
                          autoComplete="name"
                          required
                          maxLength={100}
                          className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>
                    </div>

                    {/* Mobile Number */}
                    <div>
                      <label
                        htmlFor="phone"
                        className="mb-2 block font-medium text-gray-700"
                      >
                        Mobile Number
                      </label>

                      <div className="relative">
                        <Phone
                          size={19}
                          className="absolute left-3 top-3.5 text-gray-400"
                        />

                        <input
                          id="phone"
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="Enter 10-digit mobile number"
                          autoComplete="tel"
                          inputMode="numeric"
                          maxLength={10}
                          required
                          className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <p className="mt-1 text-xs text-gray-400">
                        Enter a valid 10-digit Indian mobile number.
                      </p>
                    </div>

                    {/* Complete Address */}
                    <div>
                      <label
                        htmlFor="address"
                        className="mb-2 block font-medium text-gray-700"
                      >
                        Complete Address
                      </label>

                      <textarea
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="House number, street, area, landmark..."
                        rows={3}
                        autoComplete="street-address"
                        maxLength={500}
                        required
                        className="w-full resize-none rounded-xl border border-gray-200 p-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="area"
                        className="mb-2 block font-medium text-gray-700"
                      >
                        Area / Locality
                      </label>

                      <input
                        id="area"
                        type="text"
                        name="area"
                        value={formData.area}
                        onChange={handleChange}
                        placeholder="Enter area or locality"
                        maxLength={120}
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                      />
                    </div>

                    {/* City and Pincode */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                      <div>
                        <label
                          htmlFor="city"
                          className="mb-2 block font-medium text-gray-700"
                        >
                          City
                        </label>

                        <input
                          id="city"
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          placeholder="Enter city"
                          autoComplete="address-level2"
                          maxLength={100}
                          required
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="state"
                          className="mb-2 block font-medium text-gray-700"
                        >
                          State
                        </label>

                        <input
                          id="state"
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                          placeholder="Enter state"
                          autoComplete="address-level1"
                          maxLength={100}
                          required
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="pincode"
                          className="mb-2 block font-medium text-gray-700"
                        >
                          PIN Code
                        </label>

                        <input
                          id="pincode"
                          type="text"
                          name="pincode"
                          value={formData.pincode}
                          onChange={handleChange}
                          placeholder="6-digit PIN code"
                          autoComplete="postal-code"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>

                    </div>

                  </div>

                  {/* Payment Method */}
                  <div className="mt-9 border-t border-gray-100 pt-7">

                    <h2 className="mb-4 text-xl font-bold text-gray-900">
                      Payment Method
                    </h2>

                    <div className="flex items-center gap-4 rounded-xl border-2 border-orange-500 bg-orange-50 p-4">

                      <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-orange-500">
                        <div className="h-3 w-3 rounded-full bg-orange-500" />
                      </div>

                      <div>
                        <p className="font-semibold text-gray-900">
                          Cash on Delivery (COD)
                        </p>

                        <p className="text-sm text-gray-500">
                          Pay with cash when your order arrives.
                        </p>
                      </div>

                    </div>

                    <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
                      <ShieldCheck size={18} />
                      Secure order placement
                    </div>

                  </div>

                  {/* Error Message */}
                  {error && (
                    <div
                      role="alert"
                      className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
                    >
                      {error}
                    </div>
                  )}

                  {/* Place Order Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting || cartItems.length === 0}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw size={19} className="animate-spin" />
                        Placing Order...
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={19} />
                        Place Order · ₹{cartTotal}
                      </>
                    )}
                  </button>

                  <p className="mt-3 text-center text-xs text-gray-400">
                    Your final order amount will be confirmed by the server.
                  </p>

                </form>

              </div>

              {/* Order Summary */}
              <div>

                <div className="rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-24">

                  <h2 className="mb-6 text-xl font-bold text-gray-900">
                    Order Summary
                  </h2>

                  {/* Cart Items */}
                  <div className="mb-5 space-y-4">

                    {cartItems.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-center gap-3"
                      >

                        <img
                          src={
                            item.image ||
                            "https://placehold.co/100x100?text=Food"
                          }
                          alt={item.name}
                          className="h-14 w-14 rounded-lg object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-gray-800">
                            {item.name}
                          </p>

                          <p className="text-sm text-gray-500">
                            Qty: {item.quantity}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          {getFoodPricing(item).isEligible && (
                            <p className="text-xs text-gray-400 line-through">
                              ₹{(getFoodPricing(item).originalPrice * item.quantity).toLocaleString("en-IN")}
                            </p>
                          )}
                          <p className="font-semibold text-gray-800">
                            ₹{(getFoodPricing(item).finalPrice * item.quantity).toLocaleString("en-IN")}
                          </p>
                        </div>

                      </div>
                    ))}

                  </div>

                  {/* Price Details */}
                  <div className="space-y-4 border-t border-gray-100 pt-5">

                    <div className="flex justify-between text-gray-600">
                      <span>Total Items</span>
                      <span>{cartCount}</span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{cartOriginalTotal.toLocaleString("en-IN")}</span>
                    </div>

                    {cartDiscount > 0 && (
                      <div className="flex justify-between font-medium text-emerald-700">
                        <span>Total Discount</span>
                        <span>−₹{cartDiscount.toLocaleString("en-IN")}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-gray-600">
                      <span>Discounted Subtotal</span>
                      <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                    </div>

                    <div className="flex justify-between gap-3 text-gray-600">
                      <span>Delivery Fee</span>
                      <span className="text-right text-sm">
                        Confirmed by server
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-gray-100 pt-4 text-lg font-bold text-gray-900">
                      <span>Estimated Total</span>

                      <span className="text-orange-500">
                        ₹{cartTotal}
                      </span>
                    </div>

                  </div>

                  {/* Back to Cart */}
                  <Link
                    to="/cart"
                    className="mt-6 block text-center font-semibold text-orange-500 transition hover:text-orange-600"
                  >
                    Edit Cart
                  </Link>

                  {/* COD Information */}
                  <div className="mt-6 rounded-xl bg-green-50 p-4">
                    <p className="font-semibold text-green-700">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-green-600">
                      No online payment required. Pay when your order is delivered.
                    </p>
                  </div>

                </div>

              </div>

            </div>
          )}

        </div>

      </main>

      <Footer />
    </>
  );
}

export default Checkout;
