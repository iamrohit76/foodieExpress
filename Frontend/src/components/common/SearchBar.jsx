import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllFoods, getAllRestaurants } from "../../services/api";
import FoodPrice from "../food/FoodPrice";

function SearchBar({ placeholder = "Search your favorite food..." }) {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    let isActive = true;

    const fetchSearchData = async () => {
      setLoading(true);
      const [foodResult, restaurantResult] = await Promise.allSettled([
        getAllFoods(),
        getAllRestaurants(),
      ]);

      if (!isActive) return;

      if (foodResult.status === "fulfilled" && Array.isArray(foodResult.value)) {
        setFoods(foodResult.value);
      } else {
        console.error(
          "Search foods error:",
          foodResult.status === "rejected"
            ? foodResult.reason
            : new Error("Food search returned an invalid response")
        );
        setFoods([]);
      }

      if (
        restaurantResult.status === "fulfilled" &&
        Array.isArray(restaurantResult.value)
      ) {
        setRestaurants(restaurantResult.value);
      } else {
        console.error(
          "Search restaurants error:",
          restaurantResult.status === "rejected"
            ? restaurantResult.reason
            : new Error("Restaurant search returned an invalid response")
        );
        setRestaurants([]);
      }

      setLoading(false);
    };

    fetchSearchData();

    return () => {
      isActive = false;
    };
  }, []);

  const searchText = search.trim().toLowerCase();
  const filteredFoods = foods
    .filter((food) =>
      [food.name, food.category, food.description].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      )
    )
    .slice(0, 4);
  const filteredRestaurants = restaurants
    .filter((restaurant) =>
      [
        restaurant.name,
        restaurant.cuisine,
        restaurant.category,
        restaurant.location,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      )
    )
    .slice(0, 3);

  const handleSelectFood = (food) => {
    navigate(`/food/${food._id || food.id}`);
    setSearch("");
    setIsFocused(false);
  };

  const handleSelectRestaurant = (restaurant) => {
    navigate(`/restaurant/${restaurant._id || restaurant.id}`);
    setSearch("");
    setIsFocused(false);
  };

  const handleSearch = (event) => {
    event.preventDefault();

    if (!searchText) return;

    const exactRestaurant = restaurants.find(
      (restaurant) => restaurant.name?.toLowerCase() === searchText
    );

    if (exactRestaurant) {
      handleSelectRestaurant(exactRestaurant);
    } else if (filteredFoods.length > 0) {
      handleSelectFood(filteredFoods[0]);
    } else if (filteredRestaurants.length > 0) {
      handleSelectRestaurant(filteredRestaurants[0]);
    }
  };

  const showSuggestions = isFocused && searchText.length > 0;
  const hasResults =
    filteredFoods.length > 0 || filteredRestaurants.length > 0;

  return (
    <div className="relative w-full">
      <form
        onSubmit={handleSearch}
        role="search"
        className="home-search-form flex w-full items-center gap-1 rounded-full border border-orange-100 bg-white p-1 shadow-xl shadow-orange-950/10 transition focus-within:ring-4 focus-within:ring-white/30 sm:gap-1.5 sm:p-1.5"
      >
        <span className="ml-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#FC8019] sm:ml-2">
          <Search size={16} strokeWidth={2.4} aria-hidden="true" />
        </span>

        <input
          type="text"
          placeholder={placeholder}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setTimeout(() => setIsFocused(false), 150);
          }}
          aria-label="Search for food or restaurants"
          className="h-9 min-w-0 flex-1 border-0 bg-transparent px-1 text-[11px] text-gray-700 outline-none placeholder:text-gray-400 sm:h-11 sm:px-2 sm:text-sm"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}

        <button
          type="submit"
          className="home-search-submit inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#FF5A00] px-4 text-xs font-bold text-white shadow-sm transition duration-200 hover:bg-[#E94F00] hover:shadow-md sm:h-10 sm:px-6 sm:text-sm"
        >
          Search
        </button>
      </form>

      {showSuggestions && (
        <div className="absolute left-0 right-0 top-full z-50 mt-3 max-h-[60vh] overflow-y-auto rounded-2xl border border-gray-100 bg-white text-left shadow-2xl">
          {loading ? (
            <p className="p-5 text-center text-sm text-gray-500">
              Searching foods and restaurants...
            </p>
          ) : hasResults ? (
            <div className="py-2">
              {filteredFoods.length > 0 && (
                <>
                  <p className="px-4 pb-1 pt-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Food
                  </p>
                  {filteredFoods.map((food) => (
                    <button
                      key={food._id || food.id}
                      type="button"
                      onMouseDown={() => handleSelectFood(food)}
                      className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-orange-50"
                    >
                      <img
                        src={food.image || "/assets/home/service-burger.jpg"}
                        alt=""
                        className="h-12 w-12 rounded-xl object-cover"
                        loading="lazy"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-gray-800">
                          {food.name}
                        </span>
                        <span className="mt-1 block text-xs text-gray-500">
                          {food.category}
                        </span>
                        <FoodPrice food={food} className="mt-1 text-sm" />
                      </span>
                      <Search
                        size={18}
                        className="shrink-0 text-[#FC8019]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </>
              )}

              {filteredRestaurants.length > 0 && (
                <>
                  <p className="px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                    Restaurants
                  </p>
                  {filteredRestaurants.map((restaurant) => (
                    <button
                      key={restaurant._id || restaurant.id}
                      type="button"
                      onMouseDown={() => handleSelectRestaurant(restaurant)}
                      className="flex w-full items-center gap-4 px-4 py-3 text-left transition hover:bg-orange-50"
                    >
                      <img
                        src={
                          restaurant.image ||
                          "/assets/home/service-restaurant.jpg"
                        }
                        alt=""
                        className="h-12 w-12 rounded-xl object-cover"
                        loading="lazy"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-gray-800">
                          {restaurant.name}
                        </span>
                        <span className="mt-1 block text-sm text-gray-500">
                          Restaurant ·{" "}
                          {restaurant.cuisine || restaurant.category || "Menu"}
                        </span>
                      </span>
                      <Search
                        size={18}
                        className="shrink-0 text-[#FC8019]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </>
              )}
            </div>
          ) : (
            <p className="p-5 text-center text-sm text-gray-500">
              No matching food or restaurant found. Try another name.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
