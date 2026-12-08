
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, ArrowRight } from "lucide-react";

import RestaurantCard from "./RestaurantCard";
import { getAllRestaurants } from "../../services/api";

function PopularRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch restaurants from MongoDB
  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllRestaurants();

      if (!Array.isArray(data)) {
        throw new Error("Invalid restaurant data received from server.");
      }

      // Show only active restaurants
      const activeRestaurants = data.filter(
        (restaurant) => restaurant.isActive !== false
      );

      // Sort restaurants by rating (highest first)
      const sortedRestaurants = [...activeRestaurants].sort(
        (a, b) =>
          Number(b.rating || 0) - Number(a.rating || 0)
      );

      setRestaurants(sortedRestaurants);

    } catch (error) {
      console.error("Popular Restaurants Error:", error);
      setError(error.message || "Unable to load popular restaurants.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  // Show only top 3 restaurants
  const popularRestaurants = restaurants.slice(0, 3);

  return (
    <section className="bg-white py-16">

      <div className="w-full px-5 lg:px-10">

        {/* Section Heading */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="font-semibold text-orange-500">
              Top Places
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Popular Restaurants
            </h2>

            <p className="mt-2 text-gray-500">
              Discover the highest-rated restaurants near you.
            </p>
          </div>

          <Link
            to="/restaurants"
            className="flex items-center gap-2 font-semibold text-orange-500 transition hover:text-orange-700"
          >
            View All Restaurants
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
              Loading popular restaurants...
            </p>

          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-orange-50 px-5 py-12 text-center">

            <p className="font-medium text-red-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchRestaurants}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 font-semibold text-white transition hover:bg-orange-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>
        )}

        {/* Empty State */}
        {!loading && !error && popularRestaurants.length === 0 && (
          <div className="rounded-xl bg-orange-50 px-5 py-12 text-center">

            <div className="mb-3 text-4xl">
              🍽️
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              No Restaurants Available
            </h3>

            <p className="mt-2 text-gray-500">
              Restaurants will appear here soon.
            </p>

            <button
              type="button"
              onClick={fetchRestaurants}
              className="mt-4 font-semibold text-orange-600 hover:underline"
            >
              Refresh Restaurants
            </button>

          </div>
        )}

        {/* Restaurant Cards */}
        {!loading && !error && popularRestaurants.length > 0 && (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

            {popularRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant._id}
                restaurant={restaurant}
              />
            ))}

          </div>
        )}

        {/* Explore All Restaurants */}
        {!loading && !error && popularRestaurants.length > 0 && (
          <div className="mt-10 text-center">

            <Link
              to="/restaurants"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-7 py-3 font-semibold text-white transition hover:bg-orange-700"
            >
              Explore All Restaurants
              <ArrowRight size={18} />
            </Link>

          </div>
        )}

      </div>

    </section>
  );
}

export default PopularRestaurants;
