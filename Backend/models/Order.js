
import mongoose from "mongoose";

const coordinatesSchema = new mongoose.Schema(
  {
    lat: {
      type: Number,
      min: -90,
      max: 90,
      required: true,
    },
    lng: {
      type: Number,
      min: -180,
      max: 180,
      required: true,
    },
  },
  { _id: false }
);

const restaurantStopSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
    },
    name: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: "",
    },
    coordinates: {
      type: coordinatesSchema,
      default: null,
    },
    deliveryTime: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const trackingSchema = new mongoose.Schema(
  {
    restaurantStops: {
      type: [restaurantStopSchema],
      default: [],
    },
    partnerLocation: {
      type: coordinatesSchema,
      default: null,
    },
    estimatedDeliveryAt: {
      type: Date,
      default: null,
    },
    source: {
      type: String,
      enum: ["pending", "manual", "demo"],
      default: "pending",
    },
    updatedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const discountSnapshotSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["percentage", "fixed"],
    },
    value: {
      type: Number,
      min: 0,
    },
    amount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false }
);

// Ordered food item schema
const orderItemSchema = new mongoose.Schema(
  {
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    originalPrice: {
      type: Number,
      min: 0,
    },

    discount: {
      type: discountSnapshotSchema,
      default: undefined,
    },

    itemTotal: {
      type: Number,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

// Customer delivery details schema
const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    area: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      required: true,
    },

    state: {
      type: String,
      default: "",
    },

    pincode: {
      type: String,
      required: true,
    },

    coordinates: {
      type: coordinatesSchema,
      default: null,
    },
  },
  { _id: false }
);

// Main order schema
const orderSchema = new mongoose.Schema(
  {
    // Link order with registered customer
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    customer: {
      type: customerSchema,
      required: true,
    },

    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: function (items) {
          return items.length > 0;
        },
        message: "Order must contain at least one food item.",
      },
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    originalAmount: {
      type: Number,
      min: 0,
    },

    totalDiscount: {
      type: Number,
      min: 0,
      default: 0,
    },

    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    paymentMethod: {
      type: String,
      enum: ["COD"],
      default: "COD",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid"],
      default: "Pending",
    },

    orderStatus: {
      type: String,
      enum: [
        "Placed",
        "Confirmed",
        "Preparing",
        "Ready for Pickup",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
      ],
      default: "Placed",
    },

    tracking: {
      type: trackingSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
