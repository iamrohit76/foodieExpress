import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import RestaurantHeader from "../components/restaurant/details/RestaurantHeader";
import RestaurantMenu from "../components/restaurant/details/RestaurantMenu";

import { getRestaurantById, getAllFoods } from "../services/api";

function RestaurantDetails() {
  const { id } = useParams();

  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch restaurant and its food items
  const fetchRestaurantDetails = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch restaurant and all available foods
      const [restaurantData, allFoods] = await Promise.all([
        getRestaurantById(id),
        getAllFoods(),
      ]);

      setRestaurant(restaurantData);

      // Filter foods belonging to the selected restaurant
      const restaurantFoods = allFoods.filter((food) => {
        const foodRestaurantId =
          typeof food.restaurantId === "object"
            ? food.restaurantId?._id
            : food.restaurantId;

        return String(foodRestaurantId) === String(id);
      });

      setFoods(restaurantFoods);
    } catch (err) {
      console.error("Restaurant Details Error:", err);

      setError("Unable to load restaurant details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurantDetails();
  }, [id]);

  // Loading screen
  if (loading) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600"></div>

            <p className="mt-4 font-medium text-gray-600">
              Loading restaurant...
            </p>
          </div>
        </div>

        <Footer />
      </>
    );
  }

  // Error or restaurant not found
  if (error || !restaurant) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[60vh] items-center justify-center px-5">
          <div className="max-w-md text-center">

            <h2 className="text-2xl font-bold text-gray-800">
              Restaurant Not Found
            </h2>

            <p className="mt-3 text-gray-500">
              {error ||
                "The restaurant you are looking for does not exist."}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">

              <button
                onClick={fetchRestaurantDetails}
                className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
              >
                Try Again
              </button>

              <Link
                to="/restaurants"
                className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Back to Restaurants
              </Link>

            </div>
          </div>
        </div>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-orange-50 px-5 py-10">
        <div className="mx-auto max-w-7xl">

          {/* Restaurant Information */}
          <RestaurantHeader restaurant={restaurant} />

          {/* Restaurant Menu */}
          <div className="mt-10">

            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Restaurant Menu
              </h2>

              <p className="mt-2 text-gray-500">
                Explore delicious food from {restaurant.name}.
              </p>
            </div>

            {foods.length > 0 ? (
              <RestaurantMenu foods={foods} />
            ) : (
              <div className="rounded-xl bg-white px-5 py-12 text-center shadow-sm">

                <h3 className="text-xl font-semibold text-gray-800">
                  No Food Items Available
                </h3>

                <p className="mt-2 text-gray-500">
                  This restaurant has not added any available food items yet.
                </p>

                <Link
                  to="/restaurants"
                  className="mt-5 inline-block rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"
                >
                  Explore Other Restaurants
                </Link>

              </div>
            )}

          </div>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default RestaurantDetails;