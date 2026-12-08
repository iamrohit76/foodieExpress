import { Star, Clock, MapPin, Bike } from "lucide-react";
import { Link } from "react-router-dom";

function RestaurantCard({ restaurant }) {
  return (
    <div className="h-full flex flex-col bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-xl transition duration-300">

      {/* Restaurant Image */}

      <div className="relative">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-52 object-cover"
        />

        <span className="absolute top-4 left-4 bg-white text-orange-600 px-3 py-1 rounded-full text-sm font-semibold">
          Popular
        </span>
      </div>

      {/* Restaurant Information */}

      <div className="p-5 flex flex-1 flex-col">

        <h2 className="text-xl font-bold text-gray-800">
          {restaurant.name}
        </h2>

        <p className="text-gray-500 text-sm mt-2">
          {restaurant.cuisine}
        </p>

        <div className="flex items-center justify-between mt-5">

          <div className="flex items-center gap-1">
            {Number(restaurant.rating) > 0 ? (
              <>
                <Star
                  size={17}
                  fill="currentColor"
                  className="text-yellow-500"
                />
                <span className="font-semibold">
                  {Number(restaurant.rating).toFixed(1)}
                </span>
              </>
            ) : (
              <span className="text-sm text-gray-500">Not rated</span>
            )}
          </div>

          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <Clock size={16} />
            {restaurant.deliveryTime || "Time at checkout"}
          </div>

        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">

          <div className="flex items-center gap-1">
            <Bike size={17} />
            {restaurant.deliveryFee == null
              ? "Fee at checkout"
              : `Delivery ₹${restaurant.deliveryFee}`}
          </div>

          <div className="flex min-w-0 items-center gap-1">
            <MapPin size={16} />
            <span className="truncate">
              {restaurant.area || restaurant.location}
            </span>
          </div>

        </div>
        {(restaurant.address || restaurant.location) && (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500">
            {restaurant.address || restaurant.location}
          </p>
        )}

        <Link
          to={`/restaurant/${restaurant._id || restaurant.id}`}
          className="block text-center bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl mt-auto font-semibold transition"
        >
          View Restaurant
        </Link>

      </div>
    </div>
  );
}

export default RestaurantCard;