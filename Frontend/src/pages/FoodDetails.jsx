
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import FoodInfo from "../components/food/details/FoodInfo";
import Ingredients from "../components/food/details/Ingredients";
import QuantitySelector from "../components/food/details/QuantitySelector";
import FoodCard from "../components/food/FoodCard";
import { getAllFoods, getFoodById } from "../services/api";
import { useCart } from "../context/CartContext";
import { getFoodPricing } from "../utils/discounts";

function FoodDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [food, setFood] = useState(null);
  const [relatedFoods, setRelatedFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantitySelection, setQuantitySelection] = useState({
    foodId: id,
    quantity: 1,
  });
  const [addedFoodId, setAddedFoodId] = useState(null);
  const quantity = quantitySelection.foodId === id ? quantitySelection.quantity : 1;
  const setQuantity = (nextQuantity) =>
    setQuantitySelection({ foodId: id, quantity: nextQuantity });
  const added = addedFoodId === id;

  const fetchFood = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getFoodById(id);
      setFood(data);
    } catch (error) {
      console.error("Food Details Error:", error);
      setError("Food details could not be loaded.");
      setFood(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchFood();
  }, [fetchFood]);

  useEffect(() => {
    if (!food) return undefined;

    let active = true;

    const fetchRelatedFoods = async () => {
      try {
        const allFoods = await getAllFoods();
        const restaurantId = food.restaurantId?._id || food.restaurantId;
        const related = allFoods
          .filter((item) => {
            if (String(item._id) === String(food._id)) return false;

            const sameCategory =
              food.category &&
              item.category?.toLowerCase() === food.category.toLowerCase();
            const itemRestaurantId =
              item.restaurantId?._id || item.restaurantId;
            const sameRestaurant =
              restaurantId &&
              itemRestaurantId &&
              String(itemRestaurantId) === String(restaurantId);

            return sameCategory || sameRestaurant;
          })
          .slice(0, 4);

        if (active) setRelatedFoods(related);
      } catch (error) {
        console.error("Related Foods Error:", error);
        if (active) setRelatedFoods([]);
      }
    };

    fetchRelatedFoods();

    return () => {
      active = false;
    };
  }, [food]);

  const handleAddToCart = () => {
    if (!food || food.isAvailable === false) return;

    // Add selected quantity to cart
    addToCart(food, quantity);

    setAddedFoodId(id);

    setTimeout(() => {
      setAddedFoodId((currentFoodId) =>
        currentFoodId === id ? null : currentFoodId
      );
    }, 2000);
  };

  const handleBuyNow = () => {
    if (!food || food.isAvailable === false) return;

    addToCart(food, quantity);
    navigate("/checkout");
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[65vh] flex-col items-center justify-center bg-[#fffaf5] px-4">
          <RefreshCw size={34} className="animate-spin text-orange-500" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading food details...
          </p>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !food) {
    return (
      <>
        <Navbar />
        <main className="flex min-h-[65vh] flex-col items-center justify-center bg-[#fffaf5] px-5 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Food details unavailable
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-gray-500">
            {error || "This food item is not available."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={fetchFood}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
            <Link
              to="/foods"
              className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-300 hover:bg-orange-50"
            >
              <ArrowLeft size={17} />
              Back to Foods
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const pricing = getFoodPricing(food);
  const price = pricing.finalPrice;
  const totalAmount = price * quantity;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[linear-gradient(180deg,#fff7ed_0%,#fffaf5_44%,#fff7ed_100%)] px-4 pb-12 pt-4 sm:px-6 lg:pb-14 lg:pt-5">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/foods"
            className="mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-gray-600 transition hover:bg-white hover:text-orange-700 hover:shadow-sm"
          >
            <ArrowLeft size={17} />
            Back to Foods
          </Link>

          <section className="home-fade-up overflow-hidden rounded-[1.75rem] border border-orange-100/70 bg-white shadow-[0_24px_70px_rgba(124,45,18,0.12)] sm:rounded-[2rem]">
            <div className="grid lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)]">
              <div className="group relative aspect-[4/3] overflow-hidden bg-orange-100 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[560px] xl:min-h-[580px]">
                <img
                  src={food.image || "https://placehold.co/800x600?text=Food"}
                  alt={food.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gray-950/25 via-transparent to-white/10"
                />

                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/95 px-3.5 py-2 text-xs font-bold shadow-lg backdrop-blur sm:left-6 sm:top-6 sm:text-sm">
                  <span
                    className={`h-3 w-3 rounded-sm border-2 ${
                      food.type === "Veg"
                        ? "border-emerald-600 bg-emerald-600"
                        : "border-red-600 bg-red-600"
                    }`}
                  />
                  <span
                    className={
                      food.type === "Veg" ? "text-emerald-700" : "text-red-700"
                    }
                  >
                    {food.type || "Food"}
                  </span>
                </span>

                {food.isAvailable === false && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-950/50 p-5 backdrop-blur-[2px]">
                    <span className="rounded-full bg-white px-5 py-3 text-sm font-bold text-red-600 shadow-xl">
                      Currently unavailable
                    </span>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-col p-4 sm:p-5 lg:p-5 xl:p-6">
                <FoodInfo food={food} />

                {Array.isArray(food.ingredients) &&
                  food.ingredients.length > 0 && (
                    <div className="mt-3 border-t border-gray-100 pt-3">
                      <Ingredients ingredients={food.ingredients} />
                    </div>
                  )}

                <div className="mt-3 border-t border-gray-100 pt-3">
                  <div className="flex flex-col gap-2.5 rounded-xl bg-gray-50/80 p-2.5 sm:flex-row sm:items-center sm:justify-between sm:p-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                        Price per item
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {pricing.isEligible && (
                          <span className="text-sm text-gray-400 line-through">
                            ₹{pricing.originalPrice.toLocaleString("en-IN")}
                          </span>
                        )}
                        <p className="text-xl font-extrabold tracking-tight text-orange-600">
                          ₹{price.toLocaleString("en-IN")}
                        </p>
                        {pricing.isEligible && (
                          <span className="rounded-full bg-orange-100 px-2.5 py-1 text-[10px] font-bold text-orange-700">
                            {pricing.label}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                        Qty
                      </span>
                      <QuantitySelector
                        quantity={quantity}
                        setQuantity={setQuantity}
                      />
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-4 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-rose-50 px-3 py-2.5">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">
                        Total amount
                      </p>
                      <p className="text-[10px] text-gray-500">
                        {quantity} {quantity === 1 ? "item" : "items"}
                      </p>
                    </div>
                    <span className="text-xl font-extrabold tracking-tight text-orange-700">
                      ₹{totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={food.isAvailable === false}
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none sm:text-sm ${
                      added
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-rose-600"
                    }`}
                  >
                    {added ? (
                      <>
                        <CheckCircle size={19} />
                        Added to Cart
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={19} />
                        {food.isAvailable === false
                          ? "Currently unavailable"
                          : "Add to Cart"}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={food.isAvailable === false}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs font-bold text-orange-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50 hover:shadow-md disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400 sm:text-sm"
                  >
                    <ShoppingBag size={19} />
                    Order Now
                    <ArrowRight size={17} />
                  </button>
                </div>

                <p className="mt-1 flex items-center justify-center gap-1 text-[10px] text-gray-500">
                  <CheckCircle size={14} className="text-emerald-600" />
                  <span className="font-semibold text-gray-700">
                    Cash on Delivery
                  </span>
                  available
                </p>
              </div>
            </div>
          </section>

          {relatedFoods.length > 0 && (
            <section className="mt-10 sm:mt-12">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-orange-600">
                    More to explore
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                    You might also like
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    More dishes from the menu, picked for you.
                  </p>
                </div>
                <Link
                  to="/foods"
                  className="inline-flex items-center gap-2 text-sm font-bold text-orange-600 transition hover:gap-3 hover:text-orange-700"
                >
                  Browse all foods
                  <ArrowRight size={17} />
                </Link>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {relatedFoods.map((relatedFood) => (
                  <FoodCard key={relatedFood._id} food={relatedFood} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default FoodDetails;
