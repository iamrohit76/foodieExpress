import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Star,
  SlidersHorizontal,
  X,
  RefreshCw,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import { getAllRestaurants } from "../services/api";
import RestaurantCard from "../components/restaurant/RestaurantCard";

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState("default");

  // Fetch restaurants
  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllRestaurants();

      setRestaurants(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Restaurants Error:", err);
      setError("Unable to load restaurants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Get dynamic categories
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        restaurants
          .map((restaurant) => restaurant.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [restaurants]);

  // Filter and sort restaurants
  const filteredRestaurants = useMemo(() => {
    let result = restaurants.filter((restaurant) => {
      const searchText = search.toLowerCase();

      const restaurantName = (
        restaurant.name || ""
      ).toLowerCase();

      const cuisine = (
        restaurant.cuisine || ""
      ).toLowerCase();

      const locationText = [
        restaurant.location,
        restaurant.area,
        restaurant.address,
        restaurant.city,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        restaurantName.includes(searchText) ||
        cuisine.includes(searchText) ||
        locationText.includes(searchText);

      const matchesCategory =
        category === "All" ||
        restaurant.category === category;

      const matchesRating =
        Number(restaurant.rating || 0) >= rating;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesRating
      );
    });

    // Highest rated first
    if (sort === "rating") {
      result.sort(
        (a, b) =>
          Number(b.rating || 0) -
          Number(a.rating || 0)
      );
    }

    // Lowest delivery fee first
    if (sort === "deliveryFee") {
      result.sort(
        (a, b) =>
          Number(a.deliveryFee || 0) -
          Number(b.deliveryFee || 0)
      );
    }

    // Fastest delivery first
    if (sort === "deliveryTime") {
      result.sort((a, b) => {
        const getMinutes = (value) => {
          const match = String(value || "").match(/\d+/);
          return match ? Number(match[0]) : Infinity;
        };

        return (
          getMinutes(a.deliveryTime) -
          getMinutes(b.deliveryTime)
        );
      });
    }

    return result;
  }, [restaurants, search, category, rating, sort]);

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setRating(0);
    setSort("default");
  };

  const hasActiveFilters =
    search !== "" ||
    category !== "All" ||
    rating !== 0 ||
    sort !== "default";

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-orange-50">

        {/* Page Header */}
        <section className="bg-orange-100 px-5 py-14 text-center">

          <p className="mb-3 font-semibold uppercase tracking-wider text-orange-600">
            FoodieExpress
          </p>

          <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
            Discover Our
            <span className="text-orange-500">
              {" "}Restaurants
            </span>
          </h1>

          <p className="mt-4 text-gray-600">
            Find the best restaurants and order your favorite meals.
          </p>

        </section>

        <section className="w-full px-5 py-12 lg:px-10">

          {/* Search and Sorting */}
          <div className="mb-8 rounded-2xl bg-white p-5 shadow-sm">

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

              {/* Search */}
              <div className="relative w-full md:max-w-md">

                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-500"
                  size={20}
                />

                <input
                  type="text"
                  placeholder="Search restaurants or cuisines..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-10 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                  >
                    <X size={18} />
                  </button>
                )}

              </div>

              {/* Sorting */}
              <div className="flex items-center gap-3">

                <SlidersHorizontal
                  size={20}
                  className="shrink-0 text-orange-500"
                />

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-orange-500 md:w-auto"
                >
                  <option value="default">
                    Default Sorting
                  </option>

                  <option value="rating">
                    Highest Rated
                  </option>

                  <option value="deliveryTime">
                    Fastest Delivery
                  </option>

                  <option value="deliveryFee">
                    Lowest Delivery Fee
                  </option>
                </select>

              </div>

            </div>

            {/* Categories */}
            <div className="mt-7">

              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-900">
                <SlidersHorizontal
                  size={19}
                  className="text-orange-500"
                />
                Restaurant Categories
              </h2>

              <div className="flex flex-wrap gap-3">

                {categories.map((item) => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`rounded-full px-5 py-2 font-medium transition ${
                      category === item
                        ? "bg-orange-500 text-white shadow-sm"
                        : "bg-gray-100 text-gray-700 hover:bg-orange-100 hover:text-orange-600"
                    }`}
                  >
                    {item}
                  </button>
                ))}

              </div>

            </div>

            {/* Rating Filter */}
            <div className="mt-7 border-t pt-6">

              <h2 className="mb-4 font-bold text-gray-900">
                Minimum Rating
              </h2>

              <div className="flex flex-wrap items-center gap-3">

                {[0, 4, 4.5].map((value) => (
                  <button
                    key={value}
                    onClick={() => setRating(value)}
                    className={`flex items-center gap-1 rounded-full px-4 py-2 font-medium transition ${
                      rating === value
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-orange-100"
                    }`}
                  >
                    {value === 0 ? (
                      "All"
                    ) : (
                      <>
                        {value}+

                        <Star
                          size={15}
                          fill="currentColor"
                        />
                      </>
                    )}
                  </button>
                ))}

              </div>

            </div>

            {/* Active Filters and Clear */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5">

              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-bold text-gray-900">
                  {filteredRestaurants.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-gray-900">
                  {restaurants.length}
                </span>{" "}
                restaurants
              </p>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 font-semibold text-orange-600 hover:text-orange-700"
                >
                  <X size={17} />
                  Clear Filters
                </button>
              )}

            </div>

          </div>

          {/* Results Heading */}
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Available Restaurants
              </h2>
              <p className="mt-1 text-gray-500">
                Explore restaurants and discover delicious food.
              </p>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="py-20 text-center">

              <RefreshCw
                size={35}
                className="mx-auto animate-spin text-orange-500"
              />

              <p className="mt-4 font-medium text-gray-600">
                Loading restaurants...
              </p>

            </div>
          ) : error ? (

            /* Error */
            <div className="rounded-2xl bg-white px-5 py-16 text-center shadow-sm">

              <h2 className="text-xl font-bold text-red-500">
                Something went wrong!
              </h2>

              <p className="mt-2 text-gray-500">
                {error}
              </p>

              <button
                onClick={fetchRestaurants}
                className="mt-5 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
              >
                Try Again
              </button>

            </div>
          ) : filteredRestaurants.length > 0 ? (

            /* Restaurant Grid */
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant._id}
                  restaurant={restaurant}
                />
              ))}

            </div>
          ) : (

            /* Empty State */
            <div className="rounded-2xl bg-white px-5 py-20 text-center shadow-sm">

              <div className="mb-4 text-5xl">
                🍽️
              </div>

              <h2 className="text-2xl font-bold text-gray-900">
                No Restaurants Found!
              </h2>

              <p className="mt-2 text-gray-500">
                Try another search or change your filters.
              </p>

              <button
                onClick={clearFilters}
                className="mt-6 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
              >
                Clear Filters
              </button>

            </div>
          )}

        </section>

      </main>

      <Footer />
    </>
  );
}

export default Restaurants;