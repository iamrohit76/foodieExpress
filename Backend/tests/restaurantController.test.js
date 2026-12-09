import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Restaurant from "../models/Restaurant.js";
import {
  createRestaurant,
  updateRestaurant,
} from "../controllers/restaurantController.js";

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

test("creates a restaurant without coordinates when no map is used", async () => {
  const originalCreate = Restaurant.create;
  let createdRestaurant;
  Restaurant.create = async (data) => {
    createdRestaurant = data;
    return data;
  };

  const response = createResponse();
  try {
    await createRestaurant(
      {
        body: {
          name: "Test Restaurant",
          description: "Test description",
          cuisine: "Indian",
          location: "Bengaluru",
        },
      },
      response
    );
  } finally {
    Restaurant.create = originalCreate;
  }

  assert.equal(response.statusCode, 201);
  assert.equal(createdRestaurant.coordinates, null);
  assert.equal(createdRestaurant.geoLocation, undefined);
});

test("still rejects invalid restaurant coordinates when supplied", async () => {
  const originalCreate = Restaurant.create;
  let createCalled = false;
  Restaurant.create = async () => {
    createCalled = true;
  };

  const response = createResponse();
  try {
    await createRestaurant(
      {
        body: {
          name: "Test Restaurant",
          description: "Test description",
          cuisine: "Indian",
          location: "Bengaluru",
          coordinates: { lat: 91, lng: 77 },
        },
      },
      response
    );
  } finally {
    Restaurant.create = originalCreate;
  }

  assert.equal(response.statusCode, 400);
  assert.equal(createCalled, false);
});

test("clears restaurant coordinates when update receives null", async () => {
  const originalFindById = Restaurant.findById;
  const mockRestaurant = {
    _id: new mongoose.Types.ObjectId(),
    coordinates: { lat: 12.9716, lng: 77.5946 },
    geoLocation: { type: "Point", coordinates: [77.5946, 12.9716] },
    async save() {
      return this;
    },
  };
  Restaurant.findById = async () => mockRestaurant;

  const response = createResponse();
  try {
    await updateRestaurant(
      {
        params: { id: String(mockRestaurant._id) },
        body: { coordinates: null },
      },
      response
    );
  } finally {
    Restaurant.findById = originalFindById;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(mockRestaurant.coordinates, null);
  assert.equal(mockRestaurant.geoLocation, undefined);
});

test("updates restaurant details without requiring or clearing saved coordinates", async () => {
  const originalFindById = Restaurant.findById;
  const savedCoordinates = { lat: 12.9716, lng: 77.5946 };
  const mockRestaurant = {
    _id: new mongoose.Types.ObjectId(),
    coordinates: savedCoordinates,
    async save() {
      return this;
    },
  };
  Restaurant.findById = async () => mockRestaurant;

  const response = createResponse();
  try {
    await updateRestaurant(
      {
        params: { id: String(mockRestaurant._id) },
        body: { name: "Updated Restaurant", location: "Bengaluru" },
      },
      response
    );
  } finally {
    Restaurant.findById = originalFindById;
  }

  assert.equal(response.statusCode, 200);
  assert.deepEqual(mockRestaurant.coordinates, savedCoordinates);
});
