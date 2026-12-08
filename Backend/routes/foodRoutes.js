
import express from "express";

import {
  getAllFoods,
  getFoodById,
  getAllFoodsAdmin,
  createFood,
  updateFood,
  deleteFood,
  toggleFoodAvailability,
  toggleFoodDiscount,
} from "../controllers/foodController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Customer route
router.get("/", getAllFoods);

// Admin routes
router.get("/admin/all", adminAuth, getAllFoodsAdmin);
router.post("/", adminAuth, createFood);
router.patch("/:id/discount/toggle", adminAuth, toggleFoodDiscount);

// Dynamic routes
router.get("/:id", getFoodById);
router.put("/:id", adminAuth, updateFood);
router.delete("/:id", adminAuth, deleteFood);
router.patch("/:id/toggle", adminAuth, toggleFoodAvailability);

export default router;
