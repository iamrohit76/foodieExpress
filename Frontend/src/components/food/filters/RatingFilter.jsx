import { Star } from "lucide-react";

function RatingFilter({ rating, setRating }) {

  const ratings = [4, 3, 2, 1];

  return (
    <div>
      <h3 className="mb-3 text-sm font-bold text-gray-800">
        Minimum Rating
      </h3>
      <div className="space-y-1.5">
        {ratings.map((value) => (
          <label
            key={value}
            className={`flex cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
              rating === value
                ? "bg-amber-50 text-gray-900"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <input
              type="radio"
              name="rating"
              checked={rating === value}
              onChange={() => setRating(value)}
              className="h-3.5 w-3.5 accent-orange-500"
            />
            <span className="flex flex-1 items-center gap-1.5 pl-2">
              <Star size={14} fill="currentColor" className="text-amber-500" />
              <span>{value}+ stars</span>
            </span>
            {rating === value && (
              <span className="text-[10px] font-bold text-orange-600">
                Selected
              </span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}

export default RatingFilter;