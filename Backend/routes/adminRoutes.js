
import express from "express";

import {
  adminLogin,
  getCustomers,
  getAdminSettings,
} from "../controllers/adminController.js";

import {
  getAllOrders,
  updateOrderStatus,
  updateDeliveryPartnerLocation,
} from "../controllers/orderController.js";

import {
  getDashboardStats,
  getRevenueAnalytics,
  getOrderAnalytics,
  getOrderStatusDistribution,
  getTopSellingFoods,
  getRestaurantPerformance,
  getRecentActivity,
  getCustomerAnalytics,
} from "../controllers/adminDashboardController.js";

import adminAuth from "../middleware/adminAuth.js";
import supportAttachment from "../middleware/supportAttachment.js";
import {
  addAdminMessage,
  getAdminTicket,
  getAdminTickets,
  getSupportAnalytics,
  getSupportStats,
  updateTicketAssignee,
  updateTicketPriority,
  updateTicketStatus,
} from "../controllers/supportController.js";
import {
  createFAQ,
  deleteFAQ,
  getAdminFAQs,
  updateFAQ,
} from "../controllers/faqController.js";

const router = express.Router();

// Admin Login
router.post("/login", adminLogin);

// Protected Admin Dashboard Analytics Routes
router.get("/dashboard/stats", adminAuth, getDashboardStats);
router.get("/dashboard/revenue", adminAuth, getRevenueAnalytics);
router.get("/dashboard/orders", adminAuth, getOrderAnalytics);
router.get("/dashboard/order-status", adminAuth, getOrderStatusDistribution);
router.get("/dashboard/top-foods", adminAuth, getTopSellingFoods);
router.get(
  "/dashboard/restaurant-performance",
  adminAuth,
  getRestaurantPerformance
);
router.get("/dashboard/recent-activity", adminAuth, getRecentActivity);
router.get("/dashboard/customer-stats", adminAuth, getCustomerAnalytics);
router.get("/customers", adminAuth, getCustomers);
router.get("/settings", adminAuth, getAdminSettings);

// Protected Admin Routes
router.get("/orders", adminAuth, getAllOrders);

router.put(
  "/orders/:id/status",
  adminAuth,
  updateOrderStatus
);

router.put(
  "/orders/:id/tracking/location",
  adminAuth,
  updateDeliveryPartnerLocation
);

router.get("/support/tickets/stats", adminAuth, getSupportStats);
router.get("/support/tickets/analytics", adminAuth, getSupportAnalytics);
router.get("/support/tickets", adminAuth, getAdminTickets);
router.get("/support/tickets/:id", adminAuth, getAdminTicket);
router.post(
  "/support/tickets/:id/messages",
  adminAuth,
  supportAttachment,
  addAdminMessage
);
router.patch("/support/tickets/:id/status", adminAuth, updateTicketStatus);
router.patch("/support/tickets/:id/priority", adminAuth, updateTicketPriority);
router.patch("/support/tickets/:id/assignee", adminAuth, updateTicketAssignee);

router.get("/faqs", adminAuth, getAdminFAQs);
router.post("/faqs", adminAuth, createFAQ);
router.put("/faqs/:id", adminAuth, updateFAQ);
router.delete("/faqs/:id", adminAuth, deleteFAQ);

export default router;
