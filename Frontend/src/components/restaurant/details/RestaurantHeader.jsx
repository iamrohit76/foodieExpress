import { Star, Clock, Bike, MapPin } from "lucide-react";

function RestaurantHeader({ restaurant }) {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm">

      <img
        src={restaurant.image}
        alt={restaurant.name}
        className="w-full h-64 md:h-80 object-cover"
      />

      <div className="p-6 md:p-8">

        <h1 className="text-3xl md:text-4xl font-bold">
          {restaurant.name}
        </h1>

        <p className="text-gray-500 mt-3">
          {restaurant.description}
        </p>

        <p className="text-orange-500 mt-3 font-medium">
          {restaurant.cuisine}
        </p>

        <div className="flex flex-wrap gap-6 mt-6 text-gray-600">

          <span className="flex items-center gap-2">
            <Star size={18} fill="currentColor" className="text-yellow-500"/>
            {Number(restaurant.rating) > 0
              ? `${Number(restaurant.rating).toFixed(1)} Rating`
              : "Not rated"}
          </span>

          <span className="flex items-center gap-2">
            <Clock size={18}/>
            {restaurant.deliveryTime || "Time at checkout"}
          </span>

          <span className="flex items-center gap-2">
            <Bike size={18}/>
            {restaurant.deliveryFee == null
              ? "Fee at checkout"
              : `₹${restaurant.deliveryFee} Delivery`}
          </span>

          <span className="flex items-center gap-2">
            <MapPin size={18}/>
            {restaurant.area || restaurant.location}
          </span>

        </div>

        {restaurant.address && (
          <p className="mt-4 text-sm leading-6 text-gray-500">
            {restaurant.address}
          </p>
        )}

      </div>
    </div>
  );
}

export default RestaurantHeader;