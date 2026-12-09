
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Food from "../models/Food.js";
import {
  emitTrackingUpdate,
  normalizeCoordinates,
} from "../services/tracking.js";
import { calculateFoodPrice } from "../services/discounts.js";

const getEstimatedDeliveryAt = (restaurantStops) => {
  const estimatedMinutes = restaurantStops
    .map((stop) => {
      const values = stop.deliveryTime.match(/\d+/g) || [];
      return values.length ? Number(values[values.length - 1]) : null;
    })
    .filter((minutes) => Number.isFinite(minutes) && minutes > 0);

  if (!estimatedMinutes.length) return null;

  return new Date(Date.now() + Math.max(...estimatedMinutes) * 60 * 1000);
};

// Create New Order
export const createOrder = async (req, res) => {
  try {
    const { customer, items, paymentMethod } = req.body;

    // Check customer details
    if (
      !customer ||
      typeof customer.name !== "string" ||
      !customer.name.trim() ||
      typeof customer.phone !== "string" ||
      typeof customer.address !== "string" ||
      !customer.address.trim() ||
      (customer.area !== undefined && typeof customer.area !== "string") ||
      typeof customer.city !== "string" ||
      !customer.city.trim() ||
      typeof customer.state !== "string" ||
      !customer.state.trim() ||
      typeof customer.pincode !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all delivery details.",
      });
    }

    // Validate mobile number
    if (!/^[6-9]\d{9}$/.test(customer.phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number.",
      });
    }

    // Validate PIN code
    if (!/^\d{6}$/.test(customer.pincode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PIN code.",
      });
    }

    const deliveryCoordinates = normalizeCoordinates(customer.coordinates);

    if (!deliveryCoordinates) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid delivery location.",
      });
    }

    // Check cart items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (paymentMethod && paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Only Cash on Delivery is available.",
      });
    }

    // Validate item IDs and quantities
    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.foodId) ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid food item or quantity.",
        });
      }
    }

    // Get actual food details from database
    const foodIds = items.map((item) => item.foodId);

    const foods = await Food.find({
      _id: { $in: foodIds },
      isAvailable: true,
    }).populate(
      "restaurantId",
      "name location address deliveryTime"
    );

    if (foods.length !== new Set(foodIds).size) {
      return res.status(400).json({
        success: false,
        message: "Some food items are unavailable.",
      });
    }

    // Prepare order items using database prices
    const orderItems = items.map((item) => {
      const food = foods.find(
        (food) => food._id.toString() === item.foodId
      );
      const pricing = calculateFoodPrice(food);
      const itemTotal =
        Math.round(pricing.finalPrice * item.quantity * 100) / 100;

      return {
        foodId: food._id,
        name: food.name,
        image: food.image,
        price: pricing.finalPrice,
        originalPrice: pricing.originalPrice,
        discount: {
          type: food.discount?.type || "percentage",
          value: Number(food.discount?.value) || 0,
          amount: pricing.discountAmount,
        },
        itemTotal,
        quantity: item.quantity,
      };
    });

    const restaurantStopsById = new Map();

    foods.forEach((food) => {
      const restaurant = food.restaurantId;

      if (!restaurant?._id) return;

      restaurantStopsById.set(String(restaurant._id), {
        restaurantId: restaurant._id,
        name: restaurant.name,
        location: restaurant.address || restaurant.location || "",
        deliveryTime: restaurant.deliveryTime || "",
      });
    });

    const restaurantStops = [...restaurantStopsById.values()];

    // Calculate total amount on backend
    const totalAmount = Math.round(
      orderItems.reduce((total, item) => total + item.itemTotal, 0) * 100
    ) / 100;
    const totalDiscount = Math.round(
      orderItems.reduce(
        (total, item) =>
          total + (item.discount?.amount || 0) * item.quantity,
        0
      ) * 100
    ) / 100;
    const originalAmount = Math.round(
      orderItems.reduce(
        (total, item) => total + item.originalPrice * item.quantity,
        0
      ) * 100
    ) / 100;

    // Save order in MongoDB
    const newOrder = await Order.create({
      userId: req.user?._id || null,
      customer: {
        name: customer.name.trim(),
        phone: customer.phone,
        address: customer.address.trim(),
        area: customer.area?.trim() || "",
        city: customer.city.trim(),
        state: customer.state.trim(),
        pincode: customer.pincode,
        coordinates: deliveryCoordinates,
      },
      items: orderItems,
      totalAmount,
      originalAmount,
      totalDiscount,
      deliveryFee: 0,
      paymentMethod: "COD",
      paymentStatus: "Pending",
      orderStatus: "Placed",
      tracking: {
        restaurantStops,
        partnerLocation: null,
        estimatedDeliveryAt: getEstimatedDeliveryAt(restaurantStops),
        source: "pending",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: newOrder,
    });
  } catch (error) {
    console.log("Create Order Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to place order.",
    });
  }
};

// Retrieve tracking data only for its owner or a verified guest.
export const getTrackingDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const query = { _id: id };

    if (req.user) {
      query.$or = [
        { userId: req.user._id },
        {
          userId: null,
          "customer.phone": req.user.phone,
        },
      ];
    } else {
      const { phone } = req.query;

      if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid mobile number.",
        });
      }

      query["customer.phone"] = phone;
    }

    const order = await Order.findOne(query).select(
      "customer.name customer.phone customer.address customer.area customer.city customer.state customer.pincode customer.coordinates items totalAmount originalAmount totalDiscount deliveryFee paymentMethod paymentStatus orderStatus tracking createdAt updatedAt"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found or you are not authorized to track it.",
      });
    }

    return res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("Get Tracking Details Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch tracking details.",
    });
  }
};

// Update a customer's delivery pin for an order they can already track.
export const updateCustomerDeliveryLocation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const coordinates = normalizeCoordinates(req.body.coordinates);

    if (!coordinates) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid delivery location.",
      });
    }

    const query = { _id: id };

    if (req.user) {
      query.$or = [
        { userId: req.user._id },
        {
          userId: null,
          "customer.phone": req.user.phone,
        },
      ];
    } else {
      const { phone } = req.body;

      if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid mobile number.",
        });
      }

      query["customer.phone"] = phone;
    }

    const io = req.app.get("io");

    if (!io) {
      return res.status(503).json({
        success: false,
        message: "Live order updates are temporarily unavailable.",
      });
    }

    const order = await Order.findOne(query);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found or you are not authorized to update it.",
      });
    }

    if (["Delivered", "Cancelled"].includes(order.orderStatus)) {
      return res.status(409).json({
        success: false,
        message: "The delivery location cannot be changed for a completed order.",
      });
    }

    if (order.customer.coordinates) {
      return res.status(409).json({
        success: false,
        message: "The delivery location is fixed for this order.",
      });
    }

    order.customer.coordinates = coordinates;
    await order.save();
    emitTrackingUpdate(io, order);

    return res.status(200).json({
      success: true,
      message: "Delivery location saved successfully.",
      order,
    });
  } catch (error) {
    console.error("Update Customer Delivery Location Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update the delivery location.",
    });
  }
};


// Get Order Details by Order ID and Mobile Number (Guest Tracking)
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const { phone } = req.query;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid mobile number.",
      });
    }

    const order = await Order.findOne({
      _id: id,
      "customer.phone": phone,
    }).select(
      "customer.name customer.phone customer.address customer.area customer.city customer.state customer.pincode customer.coordinates items totalAmount originalAmount totalDiscount deliveryFee paymentMethod paymentStatus orderStatus createdAt"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found. Please check your Order ID and mobile number.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.log("Get Order Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order details.",
    });
  }
};


// ========================================
// ADMIN ORDER MANAGEMENT
// ========================================

// Get All Orders (Admin Only)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.log("Get All Orders Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders.",
    });
  }
};


// Update Order Status (Admin Only)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "Placed",
      "Confirmed",
      "Preparing",
      "Ready for Pickup",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const io = req.app.get("io");

    if (!io) {
      return res.status(503).json({
        success: false,
        message: "Live order updates are temporarily unavailable.",
      });
    }

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    emitTrackingUpdate(io, order);

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });
  } catch (error) {
    console.log("Update Order Status Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status.",
    });
  }
};

// Admin-only manual or explicitly enabled demo delivery location update.
export const updateDeliveryPartnerLocation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const io = req.app.get("io");

    if (!io) {
      return res.status(503).json({
        success: false,
        message: "Live order updates are temporarily unavailable.",
      });
    }

    const coordinates = normalizeCoordinates(req.body);

    if (!coordinates) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid latitude and longitude.",
      });
    }

    const source = req.body.source === "demo" ? "demo" : "manual";

    if (
      source === "demo" &&
      (process.env.DEMO_TRACKING_ENABLED !== "true" ||
        process.env.NODE_ENV === "production")
    ) {
      return res.status(403).json({
        success: false,
        message: "Demo tracking is disabled on this server.",
      });
    }

    const etaMinutes =
      req.body.etaMinutes === undefined
        ? null
        : Number(req.body.etaMinutes);

    if (
      etaMinutes !== null &&
      (!Number.isInteger(etaMinutes) || etaMinutes < 1 || etaMinutes > 240)
    ) {
      return res.status(400).json({
        success: false,
        message: "ETA must be a whole number between 1 and 240 minutes.",
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (["Delivered", "Cancelled"].includes(order.orderStatus)) {
      return res.status(409).json({
        success: false,
        message: "Tracking cannot be updated for a completed order.",
      });
    }

    order.tracking.partnerLocation = coordinates;
    order.tracking.source = source;
    order.tracking.updatedAt = new Date();

    if (etaMinutes !== null) {
      order.tracking.estimatedDeliveryAt = new Date(
        Date.now() + etaMinutes * 60 * 1000
      );
    }

    await order.save();
    emitTrackingUpdate(io, order);

    return res.status(200).json({
      success: true,
      message: "Delivery partner location updated.",
      order,
    });
  } catch (error) {
    console.error("Update Delivery Partner Location Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update delivery partner location.",
    });
  }
};


// ========================================
// CUSTOMER ORDER MANAGEMENT
// ========================================

// Get Logged-in Customer Orders
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await Order.find({
      $or: [
        { userId },
        {
          userId: null,
          "customer.phone": req.user.phone,
        },
      ],
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    console.log("Get My Orders Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your orders.",
    });
  }
};


// Get One Order for Logged-in Customer (Protected Tracking)
export const getMyOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    // Verify that this order belongs to the logged-in customer
    const order = await Order.findOne({
      _id: id,
      $or: [
        { userId: req.user._id },
        {
          userId: null,
          "customer.phone": req.user.phone,
        },
      ],
    }).select(
      "customer.name customer.phone customer.address customer.area customer.city customer.state customer.pincode customer.coordinates items totalAmount originalAmount totalDiscount deliveryFee paymentMethod paymentStatus orderStatus createdAt"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found in your account.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.log("Get My Order Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your order details.",
    });
  }
};


// Cancel Logged-in Customer Order
export const cancelMyOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: id,
      $or: [
        { userId: req.user._id },
        {
          userId: null,
          "customer.phone": req.user.phone,
        },
      ],
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const io = req.app.get("io");

    if (!io) {
      return res.status(503).json({
        success: false,
        message: "Live order updates are temporarily unavailable.",
      });
    }

    if (!["Placed", "Confirmed"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled.",
      });
    }

    order.orderStatus = "Cancelled";
    await order.save();
    emitTrackingUpdate(io, order);

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
      order,
    });
  } catch (error) {
    console.log("Cancel Order Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order.",
    });
  }
};
