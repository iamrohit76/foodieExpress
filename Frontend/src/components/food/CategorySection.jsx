
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, Utensils } from "lucide-react";
import CategoryCard from "./CategoryCard";
import { getAllFoods } from "../../services/api";

function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const carouselRef = useRef(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    setCanScrollPrev(carousel.scrollLeft > 10);
    setCanScrollNext(
      carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 2
    );
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const foods = await getAllFoods();

      if (!Array.isArray(foods)) {
        throw new Error("Invalid food data received from server.");
      }

      // Create categories dynamically from food data
      const categoryMap = {};

      foods.forEach((food) => {
        const categoryName = food.category?.trim();

        if (!categoryName) return;

        // Normalize category name to avoid duplicates
        const categoryKey = categoryName.toLowerCase();

        if (!categoryMap[categoryKey]) {
          categoryMap[categoryKey] = {
            name: categoryName,
            items: 0,
            image: food.image || "",
          };
        }

        categoryMap[categoryKey].items += 1;

        // Use another food image if the first one is missing
        if (!categoryMap[categoryKey].image && food.image) {
          categoryMap[categoryKey].image = food.image;
        }
      });

      const categoryList = Object.values(categoryMap).sort(
        (a, b) => b.items - a.items
      );

      setCategories(categoryList);

    } catch (error) {
      console.error("Category Fetch Error:", error);
      setError(error.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const frameId = window.requestAnimationFrame(updateScrollButtons);
    carousel.addEventListener("scroll", updateScrollButtons, {
      passive: true,
    });
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      window.cancelAnimationFrame(frameId);
      carousel.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [categories.length, updateScrollButtons]);

  const scrollCategories = (direction) => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    carousel.scrollBy({
      left: direction * carousel.clientWidth * 0.9,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full px-5 py-16 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="font-semibold text-orange-500">
              Explore Menu
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Popular Categories
            </h2>

            <p className="mt-2 text-gray-500">
              Explore delicious food from different categories.
            </p>
          </div>

          {!loading && !error && categories.length > 1 && (
            <div className="flex items-center gap-3">
              <span className="hidden text-sm font-medium text-gray-400 sm:inline">
                Swipe to explore
              </span>
              <button
                type="button"
                aria-label="Previous categories"
                onClick={() => scrollCategories(-1)}
                disabled={!canScrollPrev}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-orange-100 bg-white text-orange-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:bg-gradient-to-r hover:from-orange-500 hover:to-rose-500 hover:text-white hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-white disabled:hover:text-orange-600 disabled:hover:shadow-sm"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next categories"
                onClick={() => scrollCategories(1)}
                disabled={!canScrollNext}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-orange-100 bg-white text-orange-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:bg-gradient-to-r hover:from-orange-500 hover:to-rose-500 hover:text-white hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-white disabled:hover:text-orange-600 disabled:hover:shadow-sm"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-12">
            <RefreshCw
              size={30}
              className="animate-spin text-orange-500"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-6 text-center">
            <p className="text-red-600">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchCategories}
              className="mt-3 inline-flex items-center gap-2 font-semibold text-orange-600 hover:text-orange-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Categories */}
        {!loading && !error && categories.length > 0 && (
          <div
            ref={carouselRef}
            role="region"
            aria-label="Food categories"
            className="category-carousel -mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-4 pt-1"
          >
            {categories.map((category) => (
              <div
                key={category.name.toLowerCase()}
                className="min-w-0 basis-[82%] shrink-0 snap-start sm:basis-[calc(50%_-_0.5rem)] lg:basis-[calc(33.333%_-_0.667rem)] xl:basis-[calc(25%_-_0.75rem)]"
              >
                <CategoryCard category={category} />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 py-12 text-center">

            <Utensils
              size={40}
              className="mx-auto text-gray-400"
            />

            <h3 className="mt-4 text-lg font-bold text-gray-800">
              No Categories Available
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Food categories will appear here once foods are added.
            </p>

            <button
              type="button"
              onClick={fetchCategories}
              className="mt-4 font-semibold text-orange-600 hover:underline"
            >
              Refresh Categories
            </button>

          </div>
        )}

      </div>
    </section>
  );
}

export default CategorySection;
