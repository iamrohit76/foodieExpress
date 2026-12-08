import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import Order from "../models/Order.js";

// Admin Login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check empty fields
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Check environment configuration
    if (
      !process.env.ADMIN_EMAIL ||
      !process.env.ADMIN_PASSWORD ||
      !process.env.JWT_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message: "Admin login is not configured properly.",
      });
    }

    // Check admin credentials
    const isEmailValid =
      email.trim().toLowerCase() ===
      process.env.ADMIN_EMAIL.trim().toLowerCase();

    const isPasswordValid =
      password === process.env.ADMIN_PASSWORD;

    if (!isEmailValid || !isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin email or password.",
      });
    }

    // Create JWT token
    const token = jwt.sign(
      {
        email: process.env.ADMIN_EMAIL,
        role: "admin",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Admin login successful.",
      token,
      admin: {
        email: process.env.ADMIN_EMAIL,
        role: "admin",
      },
    });
  } catch (error) {
    console.log("Admin Login Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Admin login failed.",
    });
  }
};

// Get Customers with aggregated order & spend statistics (Admin Only)
export const getCustomers = async (req, res) => {
  try {
    const [users, orders] = await Promise.all([
      User.find({ role: "customer" })
        .select("_id name email phone isActive createdAt")
        .sort({ createdAt: -1 })
        .lean(),
      Order.find()
        .select("userId customer.phone totalAmount orderStatus createdAt")
        .lean(),
    ]);

    const statsByUserId = new Map();
    const guestStatsByPhone = new Map();

    orders.forEach((order) => {
      const amount =
        order.orderStatus === "Delivered"
          ? Number(order.totalAmount || 0)
          : 0;
      const isDelivered = order.orderStatus === "Delivered" ? 1 : 0;
      const isCancelled = order.orderStatus === "Cancelled" ? 1 : 0;

      if (order.userId) {
        const key = String(order.userId);
        const existing = statsByUserId.get(key) || {
          totalOrders: 0,
          deliveredOrders: 0,
          cancelledOrders: 0,
          totalSpending: 0,
          lastOrderAt: null,
        };
        existing.totalOrders += 1;
        existing.deliveredOrders += isDelivered;
        existing.cancelledOrders += isCancelled;
        existing.totalSpending += amount;
        if (
          !existing.lastOrderAt ||
          new Date(order.createdAt) > new Date(existing.lastOrderAt)
        ) {
          existing.lastOrderAt = order.createdAt;
        }
        statsByUserId.set(key, existing);
      } else if (order.customer?.phone) {
        const phoneKey = order.customer.phone;
        const existing = guestStatsByPhone.get(phoneKey) || {
          totalOrders: 0,
          deliveredOrders: 0,
          cancelledOrders: 0,
          totalSpending: 0,
          lastOrderAt: null,
        };
        existing.totalOrders += 1;
        existing.deliveredOrders += isDelivered;
        existing.cancelledOrders += isCancelled;
        existing.totalSpending += amount;
        if (
          !existing.lastOrderAt ||
          new Date(order.createdAt) > new Date(existing.lastOrderAt)
        ) {
          existing.lastOrderAt = order.createdAt;
        }
        guestStatsByPhone.set(phoneKey, existing);
      }
    });

    const customers = users.map((user) => {
      const userStats = statsByUserId.get(String(user._id)) || {
        totalOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
        totalSpending: 0,
        lastOrderAt: null,
      };
      const phoneStats = user.phone
        ? guestStatsByPhone.get(user.phone)
        : null;

      const totalOrders =
        userStats.totalOrders + (phoneStats?.totalOrders || 0);
      const deliveredOrders =
        userStats.deliveredOrders + (phoneStats?.deliveredOrders || 0);
      const cancelledOrders =
        userStats.cancelledOrders + (phoneStats?.cancelledOrders || 0);
      const totalSpending =
        userStats.totalSpending + (phoneStats?.totalSpending || 0);

      let lastOrderAt = userStats.lastOrderAt;
      if (
        phoneStats?.lastOrderAt &&
        (!lastOrderAt ||
          new Date(phoneStats.lastOrderAt) > new Date(lastOrderAt))
      ) {
        lastOrderAt = phoneStats.lastOrderAt;
      }

      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isActive: Boolean(user.isActive),
        createdAt: user.createdAt,
        totalOrders,
        deliveredOrders,
        cancelledOrders,
        totalSpending,
        lastOrderAt,
      };
    });

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get Customers Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch customers.",
    });
  }
};

// Get safe operational settings status (Admin Only)
export const getAdminSettings = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      settings: {
        adminEmail: process.env.ADMIN_EMAIL || "",
        environment: process.env.NODE_ENV || "development",
        port: Number(process.env.PORT || 5000),
        clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
        databaseStatus:
          mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
        smtpConfigured: Boolean(
          process.env.SMTP_HOST &&
            process.env.SMTP_USER &&
            process.env.SMTP_PASS
        ),
        demoTrackingEnabled: process.env.DEMO_TRACKING_ENABLED === "true",
        paymentMethod: "COD",
        currency: "INR",
      },
    });
  } catch (error) {
    console.error("Get Admin Settings Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load admin settings.",
    });
  }
};
