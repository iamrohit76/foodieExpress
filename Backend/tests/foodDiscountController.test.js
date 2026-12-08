import assert from "node:assert/strict";
import test from "node:test";
import Food from "../models/Food.js";
import {
  createFood,
  toggleFoodDiscount,
  updateFood,
} from "../controllers/foodController.js";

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

const requiredFoodDetails = {
  name: "Test Food",
  description: "Test description",
  price: 500,
  category: "Pizza",
  type: "Veg",
};

test("creates food with percentage and fixed discount definitions", async () => {
  const originalCreate = Food.create;
  const created = [];
  Food.create = async (data) => {
    created.push(data);
    return data;
  };

  try {
    const percentageResponse = createResponse();
    await createFood(
      {
        body: {
          ...requiredFoodDetails,
          discount: { type: "percentage", value: 20, isActive: true },
        },
      },
      percentageResponse
    );
    const fixedResponse = createResponse();
    await createFood(
      {
        body: {
          ...requiredFoodDetails,
          discount: { type: "fixed", value: 50, isActive: true },
        },
      },
      fixedResponse
    );

    assert.equal(percentageResponse.statusCode, 201);
    assert.equal(fixedResponse.statusCode, 201);
    assert.equal(created[0].discount.value, 20);
    assert.equal(created[1].discount.value, 50);
  } finally {
    Food.create = originalCreate;
  }
});

test("updates and removes an existing discount", async () => {
  const originalFindById = Food.findById;
  const food = new Food({
    ...requiredFoodDetails,
    image: "food.jpg",
    discount: { type: "percentage", value: 10, isActive: true },
  });
  food.save = async () => {};
  Food.findById = async () => food;

  try {
    const updateResponse = createResponse();
    await updateFood(
      {
        params: { id: "507f1f77bcf86cd799439011" },
        body: {
          discount: { type: "fixed", value: 75, isActive: true },
        },
      },
      updateResponse
    );
    assert.equal(updateResponse.statusCode, 200);
    assert.equal(food.discount.type, "fixed");
    assert.equal(food.discount.value, 75);

    const removeResponse = createResponse();
    await updateFood(
      {
        params: { id: "507f1f77bcf86cd799439011" },
        body: { discount: null },
      },
      removeResponse
    );
    assert.equal(removeResponse.statusCode, 200);
    assert.equal(food.discount.value, 0);
    assert.equal(food.discount.isActive, false);
  } finally {
    Food.findById = originalFindById;
  }
});

test("deactivates an existing discount through its admin action", async () => {
  const originalFindById = Food.findById;
  const food = {
    price: 500,
    discount: { type: "percentage", value: 20, isActive: true },
    async save() {},
  };
  Food.findById = async () => food;

  try {
    const response = createResponse();
    await toggleFoodDiscount(
      { params: { id: "507f1f77bcf86cd799439011" } },
      response
    );

    assert.equal(response.statusCode, 200);
    assert.equal(food.discount.isActive, false);
  } finally {
    Food.findById = originalFindById;
  }
});

test("rejects invalid discount values before writing a food item", async () => {
  const originalCreate = Food.create;
  let writeAttempted = false;
  Food.create = async () => {
    writeAttempted = true;
  };

  try {
    const response = createResponse();
    await createFood(
      {
        body: {
          ...requiredFoodDetails,
          discount: { type: "percentage", value: 101, isActive: true },
        },
      },
      response
    );

    assert.equal(response.statusCode, 400);
    assert.equal(writeAttempted, false);
  } finally {
    Food.create = originalCreate;
  }
});
