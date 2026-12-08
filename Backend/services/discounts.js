const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

export const validateDiscount = (price, discount) => {
  const originalPrice = Number(price);
  if (!Number.isFinite(originalPrice) || originalPrice < 0) {
    return "Please provide a valid price.";
  }

  if (discount == null) return null;
  if (typeof discount !== "object" || Array.isArray(discount)) {
    return "Discount details must be an object.";
  }

  const { type = "percentage", value = 0, startDate, endDate } = discount;
  const discountValue = Number(value);

  if (!["percentage", "fixed"].includes(type)) {
    return "Discount type must be percentage or fixed.";
  }
  if (!Number.isFinite(discountValue) || discountValue < 0) {
    return "Discount value cannot be negative.";
  }
  if (type === "percentage" && discountValue > 100) {
    return "Percentage discount cannot exceed 100%.";
  }
  if (type === "fixed" && discountValue >= originalPrice && discountValue > 0) {
    return "Fixed discount must be less than the original price.";
  }
  if (
    discount.isActive !== undefined &&
    typeof discount.isActive !== "boolean"
  ) {
    return "Discount status must be active or inactive.";
  }

  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;
  if (start && Number.isNaN(start.getTime())) {
    return "Please provide a valid discount start date.";
  }
  if (end && Number.isNaN(end.getTime())) {
    return "Please provide a valid discount end date.";
  }
  if (start && end && start >= end) {
    return "Discount start date must be before the end date.";
  }

  return null;
};

export const calculateFoodPrice = (food, now = new Date()) => {
  const originalPrice = roundCurrency(Number(food?.price) || 0);
  const discount = food?.discount || {};
  const value = Number(discount.value) || 0;
  const isValidDiscount = !validateDiscount(originalPrice, discount);
  const start = discount.startDate ? new Date(discount.startDate) : null;
  const end = discount.endDate ? new Date(discount.endDate) : null;
  const eligible =
    isValidDiscount &&
    discount.isActive === true &&
    value > 0 &&
    (!start || (Number.isFinite(start.getTime()) && now >= start)) &&
    (!end || (Number.isFinite(end.getTime()) && now <= end));

  const discountAmount = eligible
    ? roundCurrency(
        discount.type === "fixed"
          ? value
          : (originalPrice * value) / 100
      )
    : 0;
  const finalPrice = roundCurrency(
    Math.max(0, originalPrice - discountAmount)
  );

  return {
    originalPrice,
    discountAmount,
    finalPrice,
    discountPercentage:
      originalPrice > 0
        ? roundCurrency((discountAmount / originalPrice) * 100)
        : 0,
    isEligible: eligible,
  };
};

export const serializeFoodWithPricing = (food, now = new Date()) => {
  const serialized =
    typeof food?.toObject === "function" ? food.toObject() : { ...food };
  return {
    ...serialized,
    pricing: calculateFoodPrice(serialized, now),
  };
};
