import { SlidersHorizontal, X } from "lucide-react";

import PriceFilter from "./PriceFilter";
import RatingFilter from "./RatingFilter";

function FilterPanel({
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
  rating,
  setRating,
  foodType,
  setFoodType,
  onClear,
  onClose,
  className = "",
}) {
  return (
    <div
      className={`rounded-2xl border border-white/90 bg-white/90 p-4 shadow-[0_12px_35px_rgba(124,45,18,0.09)] backdrop-blur-xl ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-extrabold text-gray-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
            <SlidersHorizontal size={17} />
          </span>
          Filters
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-bold text-orange-600 transition hover:text-rose-600 hover:underline"
          >
            Clear all
          </button>
          {onClose && (
            <button
              type="button"
              aria-label="Close filters"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-orange-50 hover:text-orange-600"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <PriceFilter
        minPrice={minPrice}
        maxPrice={maxPrice}
        setMinPrice={setMinPrice}
        setMaxPrice={setMaxPrice}
      />

      <div className="mt-5 border-t border-orange-100 pt-4">
        <RatingFilter rating={rating} setRating={setRating} />
      </div>

      <div className="mt-5 border-t border-orange-100 pt-4">
        <h3 className="mb-3 text-sm font-bold text-gray-800">
          Dietary preference
        </h3>
        <div className="flex flex-wrap gap-2">
          {["All", "Veg", "Non-Veg"].map((type) => (
            <label
              key={type}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                foodType === type
                  ? "border-orange-200 bg-orange-50 text-orange-700"
                  : "border-gray-100 bg-white text-gray-600 hover:border-orange-200"
              }`}
            >
              <input
                type="radio"
                name="sidebarFoodType"
                checked={foodType === type}
                onChange={() => setFoodType(type)}
                className="h-3.5 w-3.5 accent-orange-500"
              />
              {type === "All" ? "All" : type}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FilterPanel;