import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Food from "../models/Food.js";
import {
  createOrder,
  updateCustomerDeliveryLocation,
} from "../controllers/orderController.js";

const createResponse = () => ({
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
});

const validOrderRequest = (coordinates = { lat: 12.9716, lng: 77.5946 }) => ({
  body: {
    customer: {
      name: "Test Customer",
      phone: "9876543210",
      address: "10 Main Street",
      area: "Central",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560001",
      coordinates,
    },
    items: [{ foodId: new mongoose.Types.ObjectId().toString(), quantity: 1 }],
    paymentMethod: "COD",
  },
});

test("requires valid delivery coordinates when creating a customer order", async () => {
  const response = createResponse();
  await createOrder(validOrderRequest({ lat: 91, lng: 77 }), response);

  assert.equal(response.statusCode, 400);
  assert.match(response.payload.message, /delivery location/i);
});

test("stores the selected delivery address and coordinates in the order snapshot", async () => {
  const request = validOrderRequest({ lat: "12.9716", lng: "77.5946" });
  const foodId = request.body.items[0].foodId;
  const restaurantId = new mongoose.Types.ObjectId();
  const food = {
    _id: new mongoose.Types.ObjectId(foodId),
    name: "Test Meal",
    image: "",
    price: 250,
    discount: {},
    restaurantId: {
      _id: restaurantId,
      name: "Test Restaurant",
      address: "Restaurant Street",
      deliveryTime: "25-30 min",
      coordinates: { lat: 13, lng: 77 },
    },
  };
  const originalFoodFind = Food.find;
  const originalOrderCreate = Order.create;
  let createdOrder;
  Food.find = () => ({
    populate: async () => [food],
  });
  Order.create = async (data) => {
    createdOrder = data;
    return { ...data, _id: new mongoose.Types.ObjectId() };
  };

  const response = createResponse();
  try {
    await createOrder(request, response);
  } finally {
    Food.find = originalFoodFind;
    Order.create = originalOrderCreate;
  }

  assert.equal(response.statusCode, 201);
  assert.deepEqual(createdOrder.customer, {
    name: "Test Customer",
    phone: "9876543210",
    address: "10 Main Street",
    area: "Central",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560001",
    coordinates: { lat: 12.9716, lng: 77.5946 },
  });
  assert.deepEqual(createdOrder.tracking.restaurantStops, [
    {
      restaurantId,
      name: "Test Restaurant",
      location: "Restaurant Street",
      deliveryTime: "25-30 min",
    },
  ]);
});

test("does not overwrite a saved delivery location on an existing order", async () => {
  const originalFindOne = Order.findOne;
  let saveCalled = false;
  const order = {
    orderStatus: "Placed",
    customer: { coordinates: { lat: 12.9716, lng: 77.5946 } },
    async save() {
      saveCalled = true;
    },
  };
  Order.findOne = async () => order;

  const response = createResponse();
  try {
    await updateCustomerDeliveryLocation(
      {
        params: { id: new mongoose.Types.ObjectId().toString() },
        body: {
          phone: "9876543210",
          coordinates: { lat: 13, lng: 78 },
        },
        app: { get: () => ({}) },
      },
      response
    );
  } finally {
    Order.findOne = originalFindOne;
  }

  assert.equal(response.statusCode, 409);
  assert.equal(saveCalled, false);
  assert.deepEqual(order.customer.coordinates, {
    lat: 12.9716,
    lng: 77.5946,
  });
});
