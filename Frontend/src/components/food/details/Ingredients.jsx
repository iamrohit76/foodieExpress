import { CheckCircle2 } from "lucide-react";

function Ingredients({ ingredients = [] }) {
  return (
    <section aria-labelledby="food-ingredients-title">
      <h2
        id="food-ingredients-title"
        className="text-sm font-bold text-gray-900"
      >
        Ingredients
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {ingredients.map((ingredient, index) => (
          <span
            key={`${ingredient}-${index}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50/80 px-2.5 py-1 text-xs font-medium text-orange-800 transition-colors hover:border-orange-200 hover:bg-orange-100"
          >
            <CheckCircle2
              aria-hidden="true"
              size={13}
              className="text-emerald-600"
            />
            {ingredient}
          </span>
        ))}
      </div>
    </section>
  );
}

export default Ingredients;