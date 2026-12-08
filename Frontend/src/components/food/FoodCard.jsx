
import { Star, Clock, ShoppingCart, Eye, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import FoodPrice from "./FoodPrice";
import { getFoodPricing } from "../../utils/discounts";

const fallbackImage = "/assets/home/hero-biryani.jpg";

function FoodCard({ food }) {
  const { addToCart } = useCart();
  const pricing = getFoodPricing(food);

  const handleAddToCart = () => {
    if (!food.isAvailable) return;

    addToCart(food);
    alert(`${food.name} added to cart!`);
  };

  return (
    <article className="food-card-enter group flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100/70 bg-white/95 shadow-[0_8px_24px_rgba(124,45,18,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-[0_18px_40px_rgba(124,45,18,0.14)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-orange-50 to-rose-50">
        <img
          src={food.image || fallbackImage}
          alt={food.name}
          loading="lazy"
          onError={(event) => {
            if (event.currentTarget.getAttribute("src") !== fallbackImage) {
              event.currentTarget.src = fallbackImage;
            }
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-gray-950/35 to-transparent p-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-2.5 py-1 text-[11px] font-bold text-gray-700 shadow-sm backdrop-blur">
            <span
              className={`h-2.5 w-2.5 rounded-sm border-2 ${
                food.type === "Veg"
                  ? "border-green-600 bg-green-600"
                  : "border-red-600 bg-red-600"
              }`}
            />
            {food.type || "Food"}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/95 px-2.5 py-1 text-xs font-bold text-gray-800 shadow-sm">
            <Star size={13} fill="currentColor" className="text-amber-500" />
            {Number(food.rating || 0).toFixed(1)}
          </span>
        </div>
        {pricing.isEligible && (
          <span
            aria-label={`Discount: ${pricing.label}`}
            className="absolute right-3 top-14 rounded-full bg-orange-600 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md"
          >
            {pricing.label}
          </span>
        )}
        {food.category && (
          <span className="absolute bottom-3 left-3 max-w-[75%] truncate rounded-full bg-orange-500/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm backdrop-blur">
            {food.category}
          </span>
        )}
        {!food.isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950/45 backdrop-blur-[1px]">
            <span className="rounded-full border border-white/70 bg-white/95 px-4 py-2 text-xs font-bold text-red-600 shadow-md">
              Currently unavailable
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex min-h-[3.25rem] items-start justify-between gap-2.5">
          <h3 className="line-clamp-2 text-base font-extrabold leading-snug text-gray-900 transition-colors group-hover:text-orange-600 sm:text-lg">
            {food.name}
          </h3>
        </div>

        {(food.restaurantName || food.restaurantId?.name || food.restaurant) && (
          <p className="mt-1 flex items-center gap-1.5 truncate text-xs font-semibold text-gray-600">
            <Store size={13} className="shrink-0 text-orange-500" />
            <span className="truncate">
              {food.restaurantName || food.restaurantId?.name || food.restaurant}
            </span>
          </p>
        )}

        <p className="mt-2 min-h-10 text-xs leading-relaxed text-gray-500 line-clamp-2 sm:text-sm">
          {food.description || "No description available."}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-orange-50 pt-3.5">
          <FoodPrice
            food={food}
            priceClassName="text-xl sm:text-2xl"
          />
          <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Clock size={14} className="text-orange-500" />
            <span>{food.time || food.preparationTime || "—"}</span>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!food.isAvailable}
            className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-2.5 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/15 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-orange-500/25 active:translate-y-0 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300 disabled:shadow-none"
          >
            <ShoppingCart size={15} />
            {food.isAvailable ? "Add to Cart" : "Unavailable"}
          </button>
          <Link
            to={`/food/${food._id}`}
            aria-label={`View details for ${food.name}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-orange-200 bg-white px-3 py-2.5 text-xs font-bold text-orange-700 transition hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-50 active:translate-y-0"
          >
            <Eye size={15} />
            <span className="hidden sm:inline">Details</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default FoodCard;
