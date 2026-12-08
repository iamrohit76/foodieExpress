import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { getTrackingUpdatePayload } from "./tracking.js";

const trackingRoom = (orderId) => `order:${orderId}`;

const authorizeCustomerOrder = (orderId, identity, phone) => {
  const query = { _id: orderId };

  if (identity?.type === "customer") {
    query.$or = [
      { userId: identity.userId },
      {
        userId: null,
        "customer.phone": identity.phone,
      },
    ];
    return query;
  }

  if (identity?.type === "guest" && /^[6-9]\d{9}$/.test(phone || "")) {
    query["customer.phone"] = phone;
    return query;
  }

  return null;
};

const initializeTrackingSockets = (io) => {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      socket.data.identity = { type: "guest" };
      return next();
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (decoded.role === "admin") {
        if (
          !process.env.ADMIN_EMAIL ||
          decoded.email !== process.env.ADMIN_EMAIL
        ) {
          return next(new Error("Admin authentication is invalid."));
        }

        socket.data.identity = { type: "admin" };
        return next();
      }

      if (!decoded.id) {
        return next(new Error("Customer authentication is invalid."));
      }

      const user = await User.findById(decoded.id).select(
        "_id phone isActive"
      );

      if (!user || !user.isActive) {
        return next(new Error("Customer account is unavailable."));
      }

      socket.data.identity = {
        type: "customer",
        userId: String(user._id),
        phone: user.phone,
      };

      return next();
    } catch (error) {
      console.error("Tracking socket authentication failed:", error.message);
      return next(new Error("Invalid or expired tracking session."));
    }
  });

  io.on("connection", (socket) => {
    socket.on("tracking:join", async (payload = {}, acknowledge) => {
      if (typeof acknowledge !== "function") return;

      const orderId = String(payload.orderId || "");

      if (!mongoose.Types.ObjectId.isValid(orderId)) {
        acknowledge({ success: false, message: "Invalid order ID." });
        return;
      }

      try {
        const identity = socket.data.identity;
        const query =
          identity?.type === "admin"
            ? { _id: orderId }
            : authorizeCustomerOrder(orderId, identity, payload.phone);

        if (!query) {
          acknowledge({
            success: false,
            message: "Order verification is required to receive live updates.",
          });
          return;
        }

        const order = await Order.findOne(query).select(
          "_id orderStatus tracking customer.coordinates"
        );

        if (!order) {
          acknowledge({
            success: false,
            message: "You are not authorized to track this order.",
          });
          return;
        }

        if (socket.data.trackingRoom) {
          await socket.leave(socket.data.trackingRoom);
        }

        const room = trackingRoom(orderId);
        await socket.join(room);
        socket.data.trackingRoom = room;

        acknowledge({ success: true });
        socket.emit("order:tracking:update", getTrackingUpdatePayload(order));
      } catch (error) {
        console.error("Tracking socket room join failed:", error.message);
        acknowledge({
          success: false,
          message: "Unable to subscribe to order updates.",
        });
      }
    });
  });
};

export default initializeTrackingSockets;
