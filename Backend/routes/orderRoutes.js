
import express from "express";

import {
  createOrder,
  getOrderById,
  getTrackingDetails,
  updateCustomerDeliveryLocation,
  getMyOrders,
  getMyOrderById,
  cancelMyOrder,
} from "../controllers/orderController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import optionalAuthMiddleware from "../middleware/optionalAuthMiddleware.js";

const router = express.Router();

// Create Order - Login optional
router.post("/", optionalAuthMiddleware, createOrder);

// Get Logged-in Customer Orders
router.get("/my-orders", authMiddleware, getMyOrders);

// Get Single Order for Logged-in Customer
router.get("/my-orders/:id", authMiddleware, getMyOrderById);

// Cancel Customer Order
router.patch("/:id/cancel", authMiddleware, cancelMyOrder);

// Owner/verified-guest order tracking details
router.get("/:id/tracking", optionalAuthMiddleware, getTrackingDetails);

// Owner/verified-guest can add a missing delivery pin to an active order
router.patch(
  "/:id/delivery-location",
  optionalAuthMiddleware,
  updateCustomerDeliveryLocation
);

// Track Order using Order ID and Phone (Guest)
router.get("/:id", getOrderById);

export default router;
