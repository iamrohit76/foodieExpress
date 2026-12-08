
import { Link } from "react-router-dom";

function CategoryCard({ category }) {
  return (
    <Link
      to={`/foods?category=${encodeURIComponent(category.name)}`}
      className="group block h-full"
    >
      <article className="flex h-full cursor-pointer flex-col items-center rounded-3xl border border-orange-100 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl">

        {/* Category Image */}
        <div className="mb-4 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-50 ring-4 ring-orange-50 transition-colors duration-300 group-hover:ring-orange-100">
          <img
            src={
              category.image ||
              "https://placehold.co/200x200?text=Food"
            }
            alt={category.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        </div>

        {/* Category Name */}
        <h3 className="font-bold text-gray-800 transition-colors group-hover:text-orange-500">
          {category.name}
        </h3>

        {/* Food Count */}
        <p className="mt-1 text-sm text-gray-500">
          {category.items} Items
        </p>

        {/* Explore Text */}
        <span className="mt-3 text-sm font-semibold text-orange-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          Explore Foods →
        </span>

      </article>
    </Link>
  );
}

export default CategoryCard;
