export const getFoodPricing = (food, now = new Date()) => {
  const originalPrice = Math.round((Number(food?.price) || 0) * 100) / 100;
  const discount = food?.discount || {};
  const value = Number(discount.value) || 0;
  const start = discount.startDate ? new Date(discount.startDate) : null;
  const end = discount.endDate ? new Date(discount.endDate) : null;
  const valid =
    ["percentage", "fixed"].includes(discount.type || "percentage") &&
    Number.isFinite(Number(discount.value ?? 0)) &&
    value >= 0 &&
    (discount.type === "fixed"
      ? value === 0 || value < originalPrice
      : value <= 100) &&
    (!start || !Number.isNaN(start.getTime())) &&
    (!end || !Number.isNaN(end.getTime())) &&
    (!start || !end || start < end);
  const eligible =
    valid &&
    discount.isActive === true &&
    value > 0 &&
    (!start || (!Number.isNaN(start.getTime()) && now >= start)) &&
    (!end || (!Number.isNaN(end.getTime()) && now <= end));
  const discountAmount = eligible
    ? Math.round(
        (discount.type === "fixed" ? value : (originalPrice * value) / 100) *
          100
      ) / 100
    : 0;
  const finalPrice =
    Math.round(Math.max(0, originalPrice - discountAmount) * 100) / 100;
  const discountPercentage =
    originalPrice > 0
      ? Math.round((discountAmount / originalPrice) * 10000) / 100
      : 0;

  return {
    originalPrice,
    discountAmount,
    finalPrice,
    discountPercentage,
    isEligible: eligible,
    label:
      discount.type === "fixed"
        ? `₹${discountAmount.toLocaleString("en-IN")} OFF`
        : `${discountPercentage}% OFF`,
  };
};
