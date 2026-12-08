const API_URL = "http://localhost:5000/api";

export const getAllFoods = async () => {
  const response = await fetch(`${API_URL}/foods`);

  if (!response.ok) {
    throw new Error("Failed to fetch foods");
  }

  const data = await response.json();
  return data.foods;
};

export const getAllRestaurants = async () => {
  const response = await fetch(`${API_URL}/restaurants`);

  if (!response.ok) {
    throw new Error("Failed to fetch restaurants");
  }

  const data = await response.json();
  return data.restaurants;
};