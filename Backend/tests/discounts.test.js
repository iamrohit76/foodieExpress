import assert from "node:assert/strict";
import test from "node:test";
import Food from "../models/Food.js";
import Order from "../models/Order.js";
import { createOrder } from "../controllers/orderController.js";
import {
  calculateFoodPrice,
  validateDiscount,
} from "../services/discounts.js";

const now = new Date("2026-12-08T12:00:00.000Z");

test("calculates percentage and fixed discounts to currency precision", () => {
  assert.deepEqual(
    calculateFoodPrice(
      {
        price: 500,
        discount: { type: "percentage", value: 20, isActive: true },
      },
      now
    ),
    {
      originalPrice: 500,
      discountAmount: 100,
      finalPrice: 400,
      discountPercentage: 20,
      isEligible: true,
    }
  );
  assert.equal(
    calculateFoodPrice(
      {
        price: 500,
        discount: { type: "fixed", value: 50, isActive: true },
      },
      now
    ).finalPrice,
    450
  );
});

test("does not apply inactive, future, or expired discounts", () => {
  const food = {
    price: 500,
    discount: {
      type: "percentage",
      value: 20,
      isActive: true,
      startDate: "2026-12-09T00:00:00.000Z",
    },
  };
  assert.equal(calculateFoodPrice(food, now).finalPrice, 500);
  assert.equal(
    calculateFoodPrice(
      {
        ...food,
        discount: {
          ...food.discount,
          startDate: null,
          endDate: "2026-12-07T23:59:59.999Z",
        },
      },
      now
    ).finalPrice,
    500
  );
  assert.equal(
    calculateFoodPrice(
      { ...food, discount: { ...food.discount, isActive: false } },
      now
    ).finalPrice,
    500
  );
  assert.equal(
    calculateFoodPrice(
      {
        price: 500,
        discount: {
          type: "percentage",
          value: 20,
          isActive: true,
          startDate: "2026-12-08T12:00:00.000Z",
          endDate: "2026-12-08T12:00:00.001Z",
        },
      },
      now
    ).finalPrice,
    400
  );
  assert.equal(
    calculateFoodPrice(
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

test("validates discount amount limits and date order", () => {
  assert.match(
    validateDiscount(500, { type: "percentage", value: 101 }),
    /cannot exceed/
  );
  assert.match(
    validateDiscount(500, { type: "fixed", value: 500 }),
    /less than/
  );
  assert.match(
    validateDiscount(500, {
      type: "percentage",
      value: 10,
      startDate: "2026-12-10",
      endDate: "2026-12-09",
    }),
    /before the end date/
  );
  assert.match(
    validateDiscount(500, { type: "fixed", value: -1 }),
    /cannot be negative/
  );
});

test("order creation ignores client prices and persists discount snapshots", async () => {
  const foodId = "507f1f77bcf86cd799439011";
  const originalFind = Food.find;
  const originalCreate = Order.create;
  let savedOrder;
  const foods = [
    {
      _id: { toString: () => foodId },
      name: "Paneer Pizza",
      image: "pizza.jpg",
      price: 500,
      discount: {
        type: "percentage",
        value: 20,
        isActive: true,
      },
      restaurantId: null,
    },
  ];

  Food.find = () => ({ populate: async () => foods });
  Order.create = async (order) => {
    savedOrder = order;
    return { _id: "order-id", ...order };
  };

  const response = {
    statusCode: null,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };

  try {
    await createOrder(
      {
        body: {
          customer: {
            name: "Test Customer",
            phone: "9876543210",
            address: "1 Test Street",
            state: "Karnataka",
            city: "Bengaluru",
            pincode: "560001",
            coordinates: { lat: 12.9716, lng: 77.5946 },
          },
          items: [{ foodId, quantity: 2, price: 1 }],
          paymentMethod: "COD",
        },
        user: null,
      },
      response
    );
  } finally {
    Food.find = originalFind;
    Order.create = originalCreate;
  }

  assert.equal(response.statusCode, 201);
  assert.equal(savedOrder.items[0].originalPrice, 500);
  assert.equal(savedOrder.items[0].price, 400);
  assert.equal(savedOrder.items[0].discount.amount, 100);
  assert.equal(savedOrder.items[0].itemTotal, 800);
  assert.equal(savedOrder.originalAmount, 1000);
  assert.equal(savedOrder.totalDiscount, 200);
  assert.equal(savedOrder.totalAmount, 800);
});
