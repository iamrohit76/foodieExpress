
import mongoose from "mongoose";
import Restaurant from "../models/Restaurant.js";
import {
  normalizeCoordinates,
  toGeoJSONPoint,
} from "../services/tracking.js";

// Get all active restaurants (Customer)
export const getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({
      isActive: true,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: restaurants.length,
      restaurants,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single restaurant by ID
export const getRestaurantById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const restaurant = await Restaurant.findOne({
      _id: req.params.id,
      isActive: true,
    });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    return res.status(200).json({
      success: true,
      restaurant,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all restaurants (Admin)
export const getAllRestaurantsAdmin = async (req, res) => {
  try {
    const restaurants = await Restaurant.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: restaurants.length,
      restaurants,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Add new restaurant (Admin)
export const createRestaurant = async (req, res) => {
  try {
    const {
      name,
      description,
      cuisine,
      category,
      rating,
      deliveryTime,
      deliveryFee,
      location,
      address,
      area,
      city,
      state,
      pincode,
      coordinates,
      image,
      isActive,
    } = req.body;

    if (!name || !description || !cuisine || !location) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, description, cuisine and location",
      });
    }

    if (
      deliveryFee !== undefined &&
      deliveryFee !== null &&
      deliveryFee !== "" &&
      (!Number.isFinite(Number(deliveryFee)) || Number(deliveryFee) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid delivery fee",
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
        message: "Restaurant rating must be between 0 and 5",
      });
    }

    if (
      pincode !== undefined &&
      pincode !== "" &&
      !/^\d{6}$/.test(String(pincode))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 6-digit PIN code.",
      });
    }

    const normalizedCoordinates = normalizeCoordinates(coordinates);

    if (
      coordinates !== undefined &&
      coordinates !== null &&
      !normalizedCoordinates
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid restaurant coordinates.",
      });
    }

    const restaurant = await Restaurant.create({
      name,
      description,
      cuisine,
      category: category || "",
      rating: rating !== undefined ? Number(rating) : 0,
      deliveryTime: deliveryTime || "",
      deliveryFee:
        deliveryFee === null || deliveryFee === ""
          ? null
          : deliveryFee !== undefined
            ? Number(deliveryFee)
            : 0,
      location,
      address: address || "",
      area: area || "",
      city: city || "",
      state: state || "",
      pincode: pincode || "",
      coordinates: normalizedCoordinates || null,
      geoLocation: normalizedCoordinates
        ? toGeoJSONPoint(normalizedCoordinates)
        : undefined,
      image: image || "",
      isActive: isActive !== undefined ? isActive : true,
    });

    return res.status(201).json({
      success: true,
      message: "Restaurant added successfully",
      restaurant,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update restaurant (Admin)
export const updateRestaurant = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const restaurant = await Restaurant.findById(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    const { deliveryFee, rating, coordinates, pincode } = req.body;

    if (
      deliveryFee !== undefined &&
      deliveryFee !== null &&
      deliveryFee !== "" &&
      (!Number.isFinite(Number(deliveryFee)) || Number(deliveryFee) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid delivery fee",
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
        message: "Restaurant rating must be between 0 and 5",
      });
    }

    if (
      pincode !== undefined &&
      pincode !== "" &&
      !/^\d{6}$/.test(String(pincode))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid 6-digit PIN code.",
      });
    }

    const normalizedCoordinates = normalizeCoordinates(coordinates);

    if (coordinates !== undefined && normalizedCoordinates === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid restaurant location before saving.",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "cuisine",
      "category",
      "rating",
      "deliveryTime",
      "deliveryFee",
      "location",
      "address",
      "area",
      "city",
      "state",
      "pincode",
      "image",
      "isActive",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        restaurant[field] =
          field === "deliveryFee" &&
                (req.body.deliveryFee === null || req.body.deliveryFee === "")
              ? null
              : req.body[field];
      }
    });

    if (coordinates !== undefined) {
      restaurant.coordinates = normalizedCoordinates;
      restaurant.geoLocation = normalizedCoordinates
        ? toGeoJSONPoint(normalizedCoordinates)
        : undefined;
    }

    await restaurant.save();

    return res.status(200).json({
      success: true,
      message: "Restaurant updated successfully",
      restaurant,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete restaurant (Admin)
export const deleteRestaurant = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const restaurant = await Restaurant.findByIdAndDelete(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Restaurant deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Toggle restaurant active/inactive (Admin)
export const toggleRestaurantStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const restaurant = await Restaurant.findById(id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    restaurant.isActive = !restaurant.isActive;

    await restaurant.save();

    return res.status(200).json({
      success: true,
      message: `Restaurant is now ${
        restaurant.isActive ? "Active" : "Inactive"
      }`,
      restaurant,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
