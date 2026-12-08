import { ArrowUpRight, Clock3, Star, Store } from "lucide-react";
import { Link } from "react-router-dom";

function FoodInfo({ food }) {
  const restaurantId = food.restaurantId?._id || food.restaurantId;
  const restaurantName =
    food.restaurantId?.name || food.restaurant || "Restaurant not specified";

  return (
    <div className="min-w-0">
      <span className="inline-flex rounded-full border border-orange-100 bg-orange-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-orange-700">
        {food.category || "Food"}
      </span>

      <h1 className="mt-1 break-words text-xl font-extrabold leading-7 tracking-tight text-gray-900 sm:text-2xl lg:text-[1.65rem]">
        {food.name}
      </h1>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <div
          aria-label={`Rated ${Number(food.rating || 0).toFixed(1)} out of 5`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-100 bg-amber-50 px-2.5 py-1 text-[11px]"
        >
          <Star
            aria-hidden="true"
            size={14}
            fill="currentColor"
            className="text-amber-500"
          />
          <span className="font-bold text-gray-900">
            {Number(food.rating || 0).toFixed(1)}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-gray-100 bg-white px-2.5 py-1 text-[11px] text-gray-600">
          <Clock3 aria-hidden="true" size={14} className="text-orange-500" />
          <span>{food.preparationTime || food.time || "Time not available"}</span>
        </div>
      </div>

      <div className="mt-2 rounded-xl border border-orange-100/80 bg-gradient-to-r from-orange-50/90 to-rose-50/70 p-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-orange-600 shadow-sm ring-1 ring-orange-100">
            <Store aria-hidden="true" size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-semibold uppercase tracking-wide text-gray-500">
              Prepared by
            </p>
            <p className="truncate text-xs font-bold text-gray-900">
              {restaurantName}
            </p>
          </div>
          {restaurantId && (
            <Link
              to={`/restaurant/${restaurantId}`}
              aria-label={`View ${restaurantName}`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-orange-600 shadow-sm transition hover:bg-orange-500 hover:text-white"
            >
              <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          )}
        </div>
      </div>

      <div className="mt-2">
        <h2 className="text-[13px] font-bold text-gray-900">About this food</h2>
        <p className="mt-1 line-clamp-2 text-xs leading-4 text-gray-600">
          {food.description || "No description is available for this item."}
        </p>
      </div>
    </div>
  );
}

export default FoodInfo;