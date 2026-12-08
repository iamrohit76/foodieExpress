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

const geoJSONPointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coordinates) =>
          coordinates.length === 2 &&
          Number.isFinite(coordinates[0]) &&
          Number.isFinite(coordinates[1]) &&
          coordinates[0] >= -180 &&
          coordinates[0] <= 180 &&
          coordinates[1] >= -90 &&
          coordinates[1] <= 90,
        message: "GeoJSON coordinates must be [longitude, latitude].",
      },
    },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    description: String,

    cuisine: {
      type: String,
      required: true,
    },

    category: String,

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    deliveryTime: String,

    deliveryFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    location: String,

    address: {
      type: String,
      default: "",
      trim: true,
    },

    area: {
      type: String,
      default: "",
      trim: true,
    },

    city: {
      type: String,
      default: "",
      trim: true,
    },

    state: {
      type: String,
      default: "",
      trim: true,
    },

    pincode: {
      type: String,
      default: "",
      trim: true,
    },

    coordinates: {
      type: coordinatesSchema,
      default: null,
    },

    geoLocation: {
      type: geoJSONPointSchema,
      default: undefined,
    },

    locationSource: {
      type: String,
      default: "",
    },

    image: String,

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

restaurantSchema.index({ geoLocation: "2dsphere" });

const Restaurant = mongoose.model("Restaurant", restaurantSchema);

export default Restaurant;