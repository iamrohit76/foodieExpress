
import FoodCard from "./FoodCard";

function FoodGrid({ foods = [] }) {
  if (!Array.isArray(foods) || foods.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-orange-200 bg-white/80 px-5 py-16 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-2xl">
          🍽️
        </div>
        <h2 className="text-xl font-bold text-gray-900">
          No foods found
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
          We couldn't find any food items matching your selection.
          Try searching for another food or changing your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-4 min-[1800px]:grid-cols-4">
      {foods.map((food) => (
        <FoodCard key={food._id || food.id} food={food} />
      ))}
    </div>
  );
}

export default FoodGrid;
