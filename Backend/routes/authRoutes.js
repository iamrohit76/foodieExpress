
import express from "express";

import {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  updateCurrentUser,
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

const passwordRecoveryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password recovery requests. Please try again later.",
  },
});

// Customer Registration
router.post("/register", registerUser);

// Customer Login
router.post("/login", loginUser);

// Password recovery
router.post("/forgot-password", passwordRecoveryLimiter, forgotPassword);
router.post("/reset-password/:token", passwordRecoveryLimiter, resetPassword);

// Get Logged-in Customer Profile
router.get("/me", authMiddleware, getCurrentUser);

// Update Customer Profile
router.put("/update-profile", authMiddleware, updateCurrentUser);

export default router;
