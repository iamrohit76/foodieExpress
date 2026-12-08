function PriceFilter({
  minPrice,
  maxPrice,
  setMinPrice,
  setMaxPrice,
}) {
  return (
    <div className="mt-4">
      <h3 className="mb-3 text-sm font-bold text-gray-800">
        Price Range
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="food-min-price"
            className="text-[11px] font-medium text-gray-500"
          >
            Minimum
          </label>
          <input
            id="food-min-price"
            type="number"
            min="0"
            value={minPrice}
            onChange={(event) => setMinPrice(event.target.value)}
            placeholder="₹ Min"
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-300 focus:ring-4 focus:ring-orange-100/70"
          />
        </div>
        <div>
          <label
            htmlFor="food-max-price"
            className="text-[11px] font-medium text-gray-500"
          >
            Maximum
          </label>
          <input
            id="food-max-price"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="₹ Max"
            className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-300 focus:ring-4 focus:ring-orange-100/70"
          />
        </div>
      </div>
    </div>
  );
}

export default PriceFilter;