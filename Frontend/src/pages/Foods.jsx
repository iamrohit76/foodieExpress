
import { useEffect, useMemo, useState } from "react";
import { Filter, Search, X, RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import FoodGrid from "../components/food/FoodGrid";
import { getAllFoods, getAllRestaurants } from "../services/api.js";
import FilterPanel from "../components/food/filters/FilterPanel";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { getFoodPricing } from "../utils/discounts";

function Foods() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Food data
  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Read selected category from URL
  const selectedCategory = searchParams.get("category") || "All";

  // Search and filters
  const [search, setSearch] = useState("");
  const [foodType, setFoodType] = useState("All");
  const [sort, setSort] = useState("default");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [rating, setRating] = useState(0);

  const [showFilters, setShowFilters] = useState(false);

  // Fetch foods from backend
  useEffect(() => {
    const fetchFoods = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAllFoods();

        setFoods(Array.isArray(data) ? data : []);
      } catch (error) {
        console.log("Food Fetch Error:", error.message);
        setError("Unable to load foods. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchFoods();
  }, []);

  useEffect(() => {
    let active = true;

    getAllRestaurants()
      .then((data) => {
        if (active) setRestaurants(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        console.error("Restaurant Fetch Error:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const foodsWithRestaurants = useMemo(
    () =>
      foods.map((food) => {
        const restaurantId =
          food.restaurantId?._id || food.restaurantId;
        const restaurant = restaurants.find(
          (item) => String(item._id || item.id) === String(restaurantId)
        );

        return {
          ...food,
          restaurantName:
            food.restaurantId?.name ||
            food.restaurant ||
            restaurant?.name ||
            "",
        };
      }),
    [foods, restaurants]
  );

  // Get dynamic categories
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        foodsWithRestaurants
          .map((food) => food.category?.trim())
          .filter(Boolean)
      ),
    ].sort();

    return ["All", ...uniqueCategories];
  }, [foodsWithRestaurants]);

  // Change category and update URL
  const handleCategoryChange = (newCategory) => {
    if (newCategory === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: newCategory });
    }
  };

  // Filter and sort foods
  const filteredFoods = useMemo(() => {
    let result = foodsWithRestaurants.filter((food) => {
      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        (food.name || "").toLowerCase().includes(searchText) ||
        (food.description || "").toLowerCase().includes(searchText) ||
        (food.restaurantName || "").toLowerCase().includes(searchText) ||
        (food.ingredients || []).some((ingredient) =>
          String(ingredient).toLowerCase().includes(searchText)
        );

      const matchesCategory =
        selectedCategory === "All" ||
        food.category?.toLowerCase() === selectedCategory.toLowerCase();

      const matchesType =
        foodType === "All" || food.type === foodType;

      const matchesMinPrice =
        minPrice === "" ||
        getFoodPricing(food).finalPrice >= Number(minPrice);

      const matchesMaxPrice =
        maxPrice === "" ||
        getFoodPricing(food).finalPrice <= Number(maxPrice);

      const matchesRating =
        Number(food.rating || 0) >= rating;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesType &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesRating
      );
    });

    if (sort === "low") {
      result.sort(
        (a, b) =>
          getFoodPricing(a).finalPrice - getFoodPricing(b).finalPrice
      );
    } else if (sort === "high") {
      result.sort(
        (a, b) =>
          getFoodPricing(b).finalPrice - getFoodPricing(a).finalPrice
      );
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [
    foodsWithRestaurants,
    search,
    selectedCategory,
    foodType,
    minPrice,
    maxPrice,
    rating,
    sort,
  ]);

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setSearchParams({});
    setFoodType("All");
    setSort("default");
    setMinPrice("");
    setMaxPrice("");
    setRating(0);
    setShowFilters(false);
  };

  return (
    <>
      <Navbar />

      <main className="flex h-[calc(100dvh-73px)] min-h-0 flex-col overflow-hidden bg-[#fffaf5]">
        <section className="sticky top-0 z-20 shrink-0 overflow-hidden border-b border-orange-100/80 bg-gradient-to-r from-orange-100 via-orange-50 to-rose-100 px-4 py-3 text-center shadow-[0_8px_24px_rgba(124,45,18,0.08)] backdrop-blur-xl sm:py-3.5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/75 to-transparent"
          />
          <div className="relative">
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Explore Our{" "}
              <span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">
                Foods
              </span>
            </h1>
            <p className="mt-1 text-xs text-gray-600 sm:text-sm">
              Discover delicious meals from our menu.
            </p>
          </div>
        </section>

        <section className="mx-auto flex min-h-0 w-full max-w-[1800px] flex-1 flex-col gap-2.5 px-3 py-3 sm:gap-3 sm:px-5 lg:px-7">
          <div className="flex shrink-0 items-center gap-2">
            <label className="group flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/90 bg-white/85 px-3.5 shadow-sm shadow-orange-950/5 backdrop-blur transition focus-within:border-orange-300 focus-within:ring-4 focus-within:ring-orange-100/70 sm:max-w-xl">
              <Search
                aria-hidden="true"
                size={18}
                className="shrink-0 text-orange-500"
              />
              <input
                type="search"
                aria-label="Search foods, ingredients, or restaurants"
                placeholder="Search foods..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-orange-50 hover:text-orange-600"
                >
                  <X size={16} />
                </button>
              )}
            </label>

            <select
              aria-label="Sort foods"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-11 w-28 shrink-0 rounded-xl border border-white/90 bg-white/85 px-2.5 text-xs font-semibold text-gray-700 shadow-sm outline-none transition focus:border-orange-300 focus:ring-4 focus:ring-orange-100/70 sm:w-40 sm:px-3 sm:text-sm"
            >
              <option value="default">Default sorting</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
              <option value="rating">Top rated</option>
            </select>

            <button
              type="button"
              aria-label="Open filters"
              aria-haspopup="dialog"
              aria-expanded={showFilters}
              onClick={() => setShowFilters(true)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-white/90 text-orange-600 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 lg:hidden"
            >
              <Filter size={18} />
            </button>
          </div>

          <section aria-label="Food category filters" className="shrink-0">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-gray-800 sm:text-base">
                Food Categories
              </h2>
              {selectedCategory !== "All" && (
                <button
                  type="button"
                  onClick={() => handleCategoryChange("All")}
                  className="text-xs font-semibold text-orange-600 transition hover:text-rose-600"
                >
                  Clear category
                </button>
              )}
            </div>

            <div className="foods-category-scroll flex gap-2 overflow-x-auto pb-1">
              {categories.map((item) => {
                const isSelected =
                  selectedCategory.toLowerCase() === item.toLowerCase();

                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleCategoryChange(item)}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition duration-200 sm:px-4 ${
                      isSelected
                        ? "border-orange-500 bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-sm shadow-orange-500/20"
                        : "border-white/90 bg-white/80 text-gray-600 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                    }`}
                  >
                    {item === "All" ? "All Foods" : item}
                  </button>
                );
              })}
            </div>
          </section>

          <div
            role="radiogroup"
            aria-label="Filter by food type"
            className="flex shrink-0 items-center gap-2"
          >
            {["All", "Veg", "Non-Veg"].map((type) => (
              <label
                key={type}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  foodType === type
                    ? "border-orange-200 bg-white text-orange-700 shadow-sm"
                    : "border-transparent text-gray-600 hover:bg-white/70"
                }`}
              >
                <input
                  type="radio"
                  name="foodType"
                  checked={foodType === type}
                  onChange={() => setFoodType(type)}
                  className="h-3.5 w-3.5 accent-orange-500"
                />
                {type === "All" ? "All Foods" : type}
              </label>
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-orange-100/70 pb-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <h2 className="truncate text-lg font-extrabold tracking-tight text-gray-900 sm:text-xl">
                {selectedCategory === "All"
                  ? "Available Foods"
                  : `${selectedCategory} Foods`}
              </h2>
              <span className="shrink-0 rounded-full border border-orange-100 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-orange-700 shadow-sm">
                {filteredFoods.length}
              </span>
            </div>
            <p className="shrink-0 text-[11px] font-medium text-gray-500 sm:text-xs">
              {loading
                ? "Loading..."
                : filteredFoods.length === 1
                  ? "item"
                  : "items"}
            </p>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-5">
            <aside className="hidden min-h-0 lg:block">
              <FilterPanel
                minPrice={minPrice}
                maxPrice={maxPrice}
                setMinPrice={setMinPrice}
                setMaxPrice={setMaxPrice}
                rating={rating}
                setRating={setRating}
                foodType={foodType}
                setFoodType={setFoodType}
                onClear={clearFilters}
                className="food-filter-scroll h-full"
              />
            </aside>

            <section
              aria-label="Available food items"
              className="food-results-scroll min-h-0 overflow-y-auto overscroll-contain scroll-smooth pr-1"
            >
              {loading ? (
                <div className="flex min-h-48 items-center justify-center rounded-2xl border border-white/80 bg-white/60">
                  <RefreshCw
                    size={28}
                    className="animate-spin text-orange-500"
                  />
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
                  <p className="text-sm font-medium text-red-600">{error}</p>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-3 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-2 text-sm font-bold text-white transition hover:shadow-md"
                  >
                    Try Again
                  </button>
                </div>
              ) : filteredFoods.length > 0 ? (
                <FoodGrid foods={filteredFoods} />
              ) : (
                <div className="rounded-2xl border border-dashed border-orange-200 bg-white/80 px-5 py-12 text-center shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900">
                    No foods found
                  </h3>
                  <p className="mt-1.5 text-sm text-gray-500">
                    Try changing your search or filters.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-4 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
              <Footer />
            </section>
          </div>
        </section>

        {showFilters && (
          <div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center lg:hidden">
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setShowFilters(false)}
              className="absolute inset-0 bg-gray-950/35 backdrop-blur-[2px]"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Food filters"
              className="relative z-10 w-full max-w-md"
            >
              <FilterPanel
                minPrice={minPrice}
                maxPrice={maxPrice}
                setMinPrice={setMinPrice}
                setMaxPrice={setMaxPrice}
                rating={rating}
                setRating={setRating}
                foodType={foodType}
                setFoodType={setFoodType}
                onClear={clearFilters}
                onClose={() => setShowFilters(false)}
                className="food-filter-scroll max-h-[min(82dvh,600px)] overflow-y-auto"
              />
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default Foods;
