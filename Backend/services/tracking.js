export const isValidCoordinates = (coordinates) => {
  if (!coordinates || typeof coordinates !== "object") return false;
  if (
    coordinates.lat === null ||
    coordinates.lat === undefined ||
    coordinates.lng === null ||
    coordinates.lng === undefined ||
    (typeof coordinates.lat === "string" && !coordinates.lat.trim()) ||
    (typeof coordinates.lng === "string" && !coordinates.lng.trim())
  ) {
    return false;
  }

  const lat = Number(coordinates.lat);
  const lng = Number(coordinates.lng);

  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
};

export const normalizeCoordinates = (coordinates) => {
  if (coordinates === undefined || coordinates === null) return null;
  if (coordinates.lat === "" && coordinates.lng === "") return null;
  if (!isValidCoordinates(coordinates)) return undefined;

  return {
    lat: Number(coordinates.lat),
    lng: Number(coordinates.lng),
  };
};

export const toGeoJSONPoint = (coordinates) => ({
  type: "Point",
  coordinates: [Number(coordinates.lng), Number(coordinates.lat)],
});

export const getTrackingUpdatePayload = (order) => ({
  orderId: String(order._id),
  orderStatus: order.orderStatus,
  customerCoordinates: order.customer?.coordinates || null,
  tracking: {
    partnerLocation: order.tracking?.partnerLocation || null,
    estimatedDeliveryAt: order.tracking?.estimatedDeliveryAt || null,
    source: order.tracking?.source || "pending",
    updatedAt: order.tracking?.updatedAt || null,
  },
});

export const emitTrackingUpdate = (io, order) => {
  io.to(`order:${order._id}`).emit(
    "order:tracking:update",
    getTrackingUpdatePayload(order)
  );
};
