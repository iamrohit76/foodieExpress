import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Restaurant from "../models/Restaurant.js";

dotenv.config();

const restaurantRecords = [
  {
    name: "Adyar Ananda Bhavan",
    area: "BTM Layout",
    address:
      "3, Marenahalli Road - Outer Ring Road, BTM Layout 1st Stage, New Tavarekere, Bengaluru, Karnataka, 560029",
    pincode: "560029",
    cuisine: "South Indian, Vegetarian",
    category: "South Indian",
    description:
      "South Indian vegetarian meals and sweets in BTM Layout.",
    image:
      "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9168828, lng: 77.609506 },
    locationSource: "https://www.openstreetmap.org/way/639368292",
  },
  {
    name: "Invitation Restaurant and Bar",
    area: "Madiwala",
    address:
      "Hosur Road, Madiwala, Bengaluru, Karnataka, 560068",
    pincode: "560068",
    cuisine: "Multi-cuisine",
    category: "Restaurant",
    description: "Multi-cuisine dining in Madiwala, Bengaluru.",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9272402, lng: 77.6162757 },
    locationSource: "https://www.openstreetmap.org/node/5350092822",
  },
  {
    name: "Truffles",
    area: "Koramangala",
    address:
      "1st A Cross Road, Koramangala 7th Block, Bengaluru, Karnataka, 560095",
    pincode: "560095",
    cuisine: "Burgers, American",
    category: "Fast Food",
    description: "Burgers and comfort food in Koramangala.",
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9335629, lng: 77.614322 },
    locationSource: "https://www.openstreetmap.org/node/3709164638",
  },
  {
    name: "Anjappar Chettinad Restaurant",
    area: "HSR Layout",
    address:
      "12th Main Road, Sector 6, HSR Layout, Bengaluru, Karnataka, 560102",
    pincode: "560102",
    cuisine: "Chettinad, South Indian",
    category: "South Indian",
    description: "Chettinad-style South Indian food in HSR Layout.",
    image:
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9143329, lng: 77.6372519 },
    locationSource: "https://www.openstreetmap.org/node/12729113332",
  },
  {
    name: "Toit",
    area: "Indiranagar",
    address:
      "298, 100 Feet Road, Old Binnamangala, Bengaluru, Karnataka, 560038",
    pincode: "560038",
    cuisine: "Pub fare, Continental",
    category: "Pub",
    description: "A brewpub and dining destination on Indiranagar's 100 Feet Road.",
    image:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9794113, lng: 77.6406278 },
    locationSource: "https://www.openstreetmap.org/node/1923665125",
  },
  {
    name: "JP Nagara Social",
    area: "JP Nagar",
    address:
      "Outer Ring Road, JP Nagar, Bengaluru, Karnataka, 560078",
    pincode: "560078",
    cuisine: "Multi-cuisine, Contemporary Indian",
    category: "Restaurant",
    description: "A contemporary dining and social space in JP Nagar.",
    image:
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9061758, lng: 77.5805046 },
    locationSource: "https://www.openstreetmap.org/node/11754772661",
  },
  {
    name: "Go Native Jayanagar",
    area: "Jayanagar",
    address:
      "10A Main Road, Jayanagar 5th Block, Pattabhirama Nagara, Bengaluru, Karnataka, 560041",
    pincode: "560041",
    cuisine: "Vegetarian, Contemporary Indian",
    category: "Indian",
    description: "Vegetarian and contemporary Indian dining in Jayanagar.",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9226084, lng: 77.5846459 },
    locationSource: "https://www.openstreetmap.org/node/8252529418",
  },
  {
    name: "Thalassery Restaurant",
    area: "Marathahalli",
    address:
      "1st Cross Road, Marathahalli, Bengaluru, Karnataka, 560037",
    pincode: "560037",
    cuisine: "Kerala, Malabar",
    category: "South Indian",
    description: "Kerala and Malabar cuisine in Marathahalli.",
    image:
      "https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9566607, lng: 77.7026574 },
    locationSource: "https://www.openstreetmap.org/node/4444204034",
  },
  {
    name: "Habba Kadal Kashmiri Restaurant",
    area: "Whitefield",
    address:
      "326, Inner Circle, Sai Layout, Whitefield, Bengaluru, Karnataka, 560066",
    pincode: "560066",
    cuisine: "Kashmiri, North Indian",
    category: "North Indian",
    description: "Kashmiri cuisine in Whitefield.",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9721976, lng: 77.7494321 },
    locationSource: "https://www.openstreetmap.org/node/12632035863",
  },
  {
    name: "Thalassery Restaurant Electronic City",
    area: "Electronic City",
    address:
      "Doddathogur Main Road, Doddathoguru, Electronics City Phase 1, Bengaluru, Karnataka, 560100",
    pincode: "560100",
    cuisine: "Kerala, Malabar",
    category: "South Indian",
    description: "Kerala and Malabar cuisine in Electronic City Phase 1.",
    image:
      "https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.8521971, lng: 77.6551085 },
    locationSource: "https://www.openstreetmap.org/node/4446148464",
  },
  {
    name: "Bellandur Social",
    area: "Bellandur",
    address:
      "Outer Ring Road, Kaadubeesanahalli, Panathur, Bengaluru, Karnataka, 560103",
    pincode: "560103",
    cuisine: "Multi-cuisine, Contemporary Indian",
    category: "Restaurant",
    description: "A contemporary dining and social space near Bellandur.",
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9377734, lng: 77.6946701 },
    locationSource: "https://www.openstreetmap.org/node/12057058306",
  },
  {
    name: "Savoury - Sea Shell Restaurant",
    area: "Bannerghatta Road",
    address:
      "#10, Bhavani Layout, Bannerghatta Road, S.G Palya, Bengaluru, Karnataka, 560029",
    pincode: "560029",
    cuisine: "Arabian, Middle Eastern",
    category: "Middle Eastern",
    description: "Arabian and Middle Eastern dining near Bannerghatta Road.",
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9310386, lng: 77.6009465 },
    locationSource: "https://www.openstreetmap.org/way/347484379",
  },
  {
    name: "Ambika Veg Restaurant",
    area: "Rajajinagar",
    address:
      "638, 46th A Cross Road, Rajajinagar 3rd Block, Bengaluru, Karnataka, 560010",
    pincode: "560010",
    cuisine: "Vegetarian, South Indian",
    category: "South Indian",
    description: "Vegetarian dining in Rajajinagar.",
    image:
      "https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9878305, lng: 77.5558493 },
    locationSource: "https://www.openstreetmap.org/node/4447163944",
  },
  {
    name: "1947 Restaurant",
    area: "Malleshwaram",
    address:
      "5, 4th Floor, Above GIRIAS, 15th Cross Road, Malleswaram, Bengaluru, Karnataka, 560003",
    pincode: "560003",
    cuisine: "North Indian",
    category: "Indian",
    description: "North Indian dining in Malleshwaram.",
    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 13.0056571, lng: 77.5690976 },
    locationSource: "https://www.openstreetmap.org/node/4444989839",
  },
  {
    name: "Yauatcha",
    area: "MG Road",
    address:
      "Mahatma Gandhi Road, Agaram, Bengaluru, Karnataka, 560008",
    pincode: "560008",
    cuisine: "Cantonese, Chinese",
    category: "Chinese",
    description: "Cantonese and Chinese dining on Mahatma Gandhi Road.",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=900&q=80",
    coordinates: { lat: 12.9732928, lng: 77.6203649 },
    locationSource: "https://www.openstreetmap.org/node/10727955503",
  },
].map((restaurant) => ({
  ...restaurant,
  city: "Bengaluru",
  state: "Karnataka",
  location: `${restaurant.area}, Bengaluru, Karnataka, India`,
  geoLocation: {
    type: "Point",
    coordinates: [restaurant.coordinates.lng, restaurant.coordinates.lat],
  },
  rating: 0,
  deliveryTime: "",
  deliveryFee: null,
  isActive: true,
}));

const seedBengaluruRestaurants = async () => {
  await connectDB();

  try {
    const result = await Restaurant.bulkWrite(
      restaurantRecords.map((restaurant) => ({
        updateOne: {
          filter: {
            name: restaurant.name,
            area: restaurant.area,
            city: restaurant.city,
          },
          update: { $set: restaurant },
          upsert: true,
        },
      })),
      { ordered: true }
    );

    console.log(
      `Bengaluru restaurant seed complete: ${restaurantRecords.length} records processed, ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`
    );
  } catch (error) {
    console.error("Bengaluru restaurant seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedBengaluruRestaurants();
