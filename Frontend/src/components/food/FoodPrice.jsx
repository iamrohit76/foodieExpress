import { getFoodPricing } from "../../utils/discounts";

function FoodPrice({ food, className = "", priceClassName = "" }) {
  const pricing = getFoodPricing(food);

  return (
    <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      {pricing.isEligible && (
        <span className="text-sm font-medium text-gray-400 line-through">
          ₹{pricing.originalPrice.toLocaleString("en-IN")}
        </span>
      )}
      <span
        className={`font-extrabold tracking-tight text-orange-600 ${priceClassName}`}
      >
        ₹{pricing.finalPrice.toLocaleString("en-IN")}
      </span>
      {pricing.isEligible && (
        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
          {pricing.label}
        </span>
      )}
    </div>
  );
}

export default FoodPrice;
