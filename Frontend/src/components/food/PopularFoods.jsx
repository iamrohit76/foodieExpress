
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, ArrowRight } from "lucide-react";

import FoodCard from "./FoodCard";
import { getAllFoods } from "../../services/api";

function PopularFoods() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch foods from MongoDB
  const fetchFoods = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllFoods();

      if (!Array.isArray(data)) {
        throw new Error("Invalid food data received from server.");
      }

      // Show only available foods
      const availableFoods = data.filter(
        (food) => food.isAvailable !== false
      );

      // Sort foods by rating (highest first)
      const sortedFoods = [...availableFoods].sort(
        (a, b) =>
          Number(b.rating || 0) - Number(a.rating || 0)
      );

      setFoods(sortedFoods);

    } catch (error) {
      console.error("Popular Foods Error:", error);
      setError(error.message || "Unable to load popular foods.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFoods();
  }, [fetchFoods]);

  // Show only top 3 foods
  const popularFoods = foods.slice(0, 3);

  return (
    <section className="bg-orange-50 py-16">

      <div className="w-full px-5 lg:px-10">

        {/* Section Heading */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="font-semibold text-orange-500">
              Customer Favorites
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Popular Foods
            </h2>

            <p className="mt-2 text-gray-500">
              Explore our most loved and highest-rated dishes.
            </p>
          </div>

          <Link
            to="/foods"
            className="flex items-center gap-2 font-semibold text-orange-500 transition hover:text-orange-700"
          >
            View All Foods
            <ArrowRight size={18} />
          </Link>

        </div>

        {/* Loading */}
        {loading && (
          <div className="py-12 text-center">

            <RefreshCw
              size={32}
              className="mx-auto animate-spin text-orange-500"
            />

            <p className="mt-3 text-gray-500">
              Loading popular foods...
            </p>

          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-white px-5 py-12 text-center shadow-sm">

            <p className="font-medium text-red-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchFoods}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 font-semibold text-white transition hover:bg-orange-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>
        )}

        {/* Empty State */}
        {!loading && !error && popularFoods.length === 0 && (
          <div className="rounded-xl bg-white px-5 py-12 text-center shadow-sm">

            <div className="mb-3 text-4xl">
              🍽️
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              No Foods Available
            </h3>

            <p className="mt-2 text-gray-500">
              Delicious food items will appear here soon.
            </p>

            <button
              type="button"
              onClick={fetchFoods}
              className="mt-4 font-semibold text-orange-600 hover:underline"
            >
              Refresh Foods
            </button>

          </div>
        )}

        {/* Food Cards */}
        {!loading && !error && popularFoods.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {popularFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
              />
            ))}

          </div>
        )}

        {/* Bottom View All Button */}
        {!loading && !error && popularFoods.length > 0 && (
          <div className="mt-10 text-center">

            <Link
              to="/foods"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-7 py-3 font-semibold text-white transition hover:bg-orange-700"
            >
              Explore All Foods
              <ArrowRight size={18} />
            </Link>

          </div>
        )}

      </div>

    </section>
  );
}

export default PopularFoods;
