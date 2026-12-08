
import mongoose from "mongoose";
import Food from "../models/Food.js";
import {
  calculateFoodPrice,
  serializeFoodWithPricing,
  validateDiscount,
} from "../services/discounts.js";

// Get all available foods (Customer)
export const getAllFoods = async (req, res) => {
  try {
    const foods = await Food.find({ isAvailable: true }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: foods.length,
      foods: foods.map((food) => serializeFoodWithPricing(food)),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single food by ID
export const getFoodById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID",
      });
    }

    const food = await Food.findById(req.params.id).populate(
      "restaurantId",
      "name"
    );

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found",
      });
    }

    return res.status(200).json({
      success: true,
      food: serializeFoodWithPricing(food),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all foods (Admin - includes unavailable foods)
export const getAllFoodsAdmin = async (req, res) => {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: foods.length,
      foods: foods.map((food) => serializeFoodWithPricing(food)),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add new food (Admin)
export const createFood = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      type,
      image,
      rating,
      time,
      ingredients,
      restaurantId,
      isAvailable,
      discount,
    } = req.body;

    if (!name || !description || price === undefined || !category || !type) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required food details",
      });
    }

    if (
      price === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid price",
      });
    }

    const discountError = validateDiscount(price, discount);
    if (discountError) {
      return res.status(400).json({ success: false, message: discountError });
    }

    if (
      rating !== undefined &&
      (!Number.isFinite(Number(rating)) ||
        Number(rating) < 0 ||
        Number(rating) > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Food rating must be between 0 and 5",
      });
    }

    if (!["Veg", "Non-Veg"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Food type must be Veg or Non-Veg",
      });
    }

    if (
      restaurantId &&
      !mongoose.Types.ObjectId.isValid(restaurantId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const food = await Food.create({
      name,
      description,
      price: Number(price),
      discount: discount || undefined,
      category,
      type,
      image: image || "",
      rating: rating || 0,
      time: time || "",
      ingredients: ingredients || [],
      restaurantId: restaurantId || undefined,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
    });

    return res.status(201).json({
      success: true,
      message: "Food added successfully",
      food: serializeFoodWithPricing(food),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update food (Admin)
export const updateFood = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID",
      });
    }

    const food = await Food.findById(id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found",
      });
    }

    const { price, type, rating, restaurantId } = req.body;
    const nextPrice = price === undefined ? food.price : Number(price);
    const nextDiscount =
      req.body.discount === undefined ? food.discount : req.body.discount;

    if (req.body.discount === null) {
      food.discount = { type: "percentage", value: 0, isActive: false };
    } else {
      const discountError = validateDiscount(nextPrice, nextDiscount);
      if (discountError) {
        return res.status(400).json({ success: false, message: discountError });
      }
    }

    if (
      price !== undefined &&
      (!Number.isFinite(Number(price)) || Number(price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid price",
      });
    }

    if (type !== undefined && !["Veg", "Non-Veg"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Food type must be Veg or Non-Veg",
      });
    }

    if (
      rating !== undefined &&
      (!Number.isFinite(Number(rating)) ||
        Number(rating) < 0 ||
        Number(rating) > 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Food rating must be between 0 and 5",
      });
    }

    if (
      restaurantId &&
      !mongoose.Types.ObjectId.isValid(restaurantId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "price",
      "category",
      "type",
      "image",
      "rating",
      "time",
      "ingredients",
      "restaurantId",
      "isAvailable",
      "discount",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === "restaurantId") {
          food.restaurantId = req.body.restaurantId || undefined;
        } else if (field === "discount" && req.body.discount === null) {
          food.set("discount", {
            type: "percentage",
            value: 0,
            isActive: false,
          });
          food.markModified("discount");
        } else if (field === "discount") {
          food.set("discount", req.body.discount);
          food.markModified("discount");
        } else {
          food[field] = req.body[field];
        }
      }
    });

    await food.save();

    return res.status(200).json({
      success: true,
      message: "Food updated successfully",
      food: serializeFoodWithPricing(food),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const toggleFoodDiscount = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid food ID" });
    }

    const food = await Food.findById(id);
    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    food.discount =
      food.discount || { type: "percentage", value: 0, isActive: false };
    if (!food.discount.isActive) {
      if (!(Number(food.discount.value) > 0)) {
        return res.status(400).json({
          success: false,
          message: "Configure a discount value before activating it.",
        });
      }
      const discountError = validateDiscount(food.price, food.discount);
      if (discountError) {
        return res.status(400).json({ success: false, message: discountError });
      }
    }

    food.discount.isActive = !food.discount.isActive;
    await food.save();

    return res.status(200).json({
      success: true,
      message: `Discount is now ${food.discount.isActive ? "active" : "inactive"}`,
      food: serializeFoodWithPricing(food),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Delete food (Admin)
export const deleteFood = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID",
      });
    }

    const food = await Food.findByIdAndDelete(id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Food deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Toggle food availability (Admin)
export const toggleFoodAvailability = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food ID",
      });
    }

    const food = await Food.findById(id);

    if (!food) {
      return res.status(404).json({
        success: false,
        message: "Food not found",
      });
    }

    food.isAvailable = !food.isAvailable;
    await food.save();

    return res.status(200).json({
      success: true,
      message: `Food is now ${
        food.isAvailable ? "available" : "unavailable"
      }`,
      food,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
