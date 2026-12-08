import assert from "node:assert/strict";
import test from "node:test";
import { getFoodPricing } from "../src/utils/discounts.js";

const now = new Date("2026-12-08T12:00:00.000Z");

test("customer pricing helper computes percent and fixed offers", () => {
  assert.equal(
    getFoodPricing(
      {
        price: 500,
        discount: { type: "percentage", value: 20, isActive: true },
      },
      now
    ).finalPrice,
    400
  );
  assert.equal(
    getFoodPricing(
      {
        price: 500,
        discount: { type: "fixed", value: 50, isActive: true },
      },
      now
    ).finalPrice,
    450
  );
});

test("customer pricing helper hides inactive and scheduled-out offers", () => {
  const food = {
    price: 500,
    discount: {
      type: "percentage",
      value: 20,
      isActive: true,
      startDate: "2026-12-09T00:00:00.000Z",
    },
  };
  assert.equal(getFoodPricing(food, now).isEligible, false);
  assert.equal(
    getFoodPricing(
      {
        ...food,
        discount: { ...food.discount, startDate: null, isActive: false },
      },
      now
    ).finalPrice,
    500
  );
  assert.equal(
    getFoodPricing(
      {
        price: 500,
        discount: {
          type: "percentage",
          value: 20,
          isActive: true,
          startDate: "2026-12-08T11:59:59.999Z",
          endDate: "2026-12-08T12:00:00.000Z",
        },
      },
      now
    ).finalPrice,
    400
  );
});
