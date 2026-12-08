
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_BASE = `${API_URL}/api`;

// Common API request function
const apiRequest = async (endpoint) => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || `Request failed: ${response.status}`
      );
    }

    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);

    throw error;
  }
};

// Get all foods
export const getAllFoods = async () => {
  const data = await apiRequest("/foods");
  return data.foods || [];
};

// Get all restaurants
export const getAllRestaurants = async () => {
  const data = await apiRequest("/restaurants");
  return data.restaurants || [];
};

// Get single restaurant
export const getRestaurantById = async (id) => {
  const data = await apiRequest(`/restaurants/${id}`);
  return data.restaurant;
};

// Get single food
export const getFoodById = async (id) => {
  const data = await apiRequest(`/foods/${id}`);
  return data.food;
};
