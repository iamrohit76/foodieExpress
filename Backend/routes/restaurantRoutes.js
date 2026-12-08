
import express from "express";

import {
  getAllRestaurants,
  getRestaurantById,
  getAllRestaurantsAdmin,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  toggleRestaurantStatus,
} from "../controllers/restaurantController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Customer routes
router.get("/", getAllRestaurants);

// Admin routes
router.get("/admin/all", adminAuth, getAllRestaurantsAdmin);
router.post("/", adminAuth, createRestaurant);

// Dynamic routes
router.get("/:id", getRestaurantById);
router.put("/:id", adminAuth, updateRestaurant);
router.delete("/:id", adminAuth, deleteRestaurant);
router.patch("/:id/toggle", adminAuth, toggleRestaurantStatus);

export default router;
