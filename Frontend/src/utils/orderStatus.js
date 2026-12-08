export const ORDER_STATUSES = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

export const getOrderStatusBadge = (status) => {
  switch (status) {
    case "Placed":
      return "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70";
    case "Confirmed":
      return "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70";
    case "Preparing":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70";
    case "Ready for Pickup":
      return "bg-sky-50 text-sky-700 ring-1 ring-sky-200/70";
    case "Out for Delivery":
      return "bg-orange-50 text-orange-700 ring-1 ring-orange-200/70";
    case "Delivered":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70";
    case "Cancelled":
      return "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70";
    default:
      return "bg-gray-100 text-gray-700";
  }
};
