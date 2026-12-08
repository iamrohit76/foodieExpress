import { useState } from "react";
import FoodGrid from "../../food/FoodGrid";

import {
  Search,
  X,
  SlidersHorizontal,
} from "lucide-react";

function RestaurantMenu({ foods = [] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("All");

  // Get unique categories from restaurant foods
  const categories = [
    "All",
    ...new Set(
      foods
        .map((food) => food.category)
        .filter(Boolean)
    ),
  ];

  // Filter food items
  const filteredFoods = foods.filter((food) => {
    const matchesSearch = food.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      food.category === selectedCategory;

    const matchesType =
      selectedType === "All" ||
      food.type === selectedType;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesType
    );
  });

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("All");
    setSelectedType("All");
  };

  const hasActiveFilters =
    searchTerm !== "" ||
    selectedCategory !== "All" ||
    selectedType !== "All";

  return (
    <section className="mt-12">

      {/* Menu Heading */}
      <div className="mb-7">

        <p className="font-semibold text-orange-500">
          Our Menu
        </p>

        <h2 className="mt-2 text-3xl font-bold text-gray-900">
          Available Foods
        </h2>

        <p className="mt-2 text-gray-500">
          Choose your favorite dishes.
        </p>

      </div>

      {/* Search and Filters */}
      <div className="mb-8 rounded-2xl bg-white p-5 shadow-sm">

        {/* Search Box */}
        <div className="relative">

          <Search
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search your favorite food..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />

          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              <X size={18} />
            </button>
          )}

        </div>

        {/* Category Filter */}
        <div className="mt-6">

          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal
              size={18}
              className="text-orange-500"
            />

            <h3 className="font-semibold text-gray-800">
              Categories
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">

            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-orange-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-600 hover:bg-orange-100 hover:text-orange-600"
                }`}
              >
                {category}
              </button>
            ))}

          </div>

        </div>

        {/* Food Type Filter */}
        <div className="mt-6">

          <h3 className="mb-3 font-semibold text-gray-800">
            Food Type
          </h3>

          <div className="flex flex-wrap gap-3">

            <button
              onClick={() => setSelectedType("All")}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                selectedType === "All"
                  ? "border-orange-500 bg-orange-50 text-orange-600"
                  : "border-gray-200 text-gray-600 hover:border-orange-300"
              }`}
            >
              All Foods
            </button>

            <button
              onClick={() => setSelectedType("Veg")}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                selectedType === "Veg"
                  ? "border-green-500 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-600 hover:border-green-300"
              }`}
            >
              <span className="h-3 w-3 rounded-full border-2 border-green-600 bg-green-500"></span>
              Veg
            </button>

            <button
              onClick={() => setSelectedType("Non-Veg")}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                selectedType === "Non-Veg"
                  ? "border-red-500 bg-red-50 text-red-700"
                  : "border-gray-200 text-gray-600 hover:border-red-300"
              }`}
            >
              <span className="h-3 w-3 rounded-full border-2 border-red-600 bg-red-500"></span>
              Non-Veg
            </button>

          </div>

        </div>

        {/* Filter Results */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4">

          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-bold text-gray-900">
              {filteredFoods.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-gray-900">
              {foods.length}
            </span>{" "}
            food items
          </p>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              <X size={16} />
              Clear Filters
            </button>
          )}

        </div>

      </div>

      {/* Food Grid */}
      {filteredFoods.length > 0 ? (
        <FoodGrid foods={filteredFoods} />
      ) : (
        <div className="rounded-2xl bg-white px-5 py-16 text-center shadow-sm">

          <div className="mb-4 text-5xl">
            🍽️
          </div>

          <h3 className="text-xl font-bold text-gray-800">
            No Food Found
          </h3>

          <p className="mt-2 text-gray-500">
            No food items match your search or selected filters.
          </p>

          <button
            onClick={clearFilters}
            className="mt-5 rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
          >
            Clear Filters
          </button>

        </div>
      )}

    </section>
  );
}

export default RestaurantMenu;