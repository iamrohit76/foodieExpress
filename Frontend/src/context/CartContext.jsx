
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { getFoodPricing } from "../utils/discounts";

const CartContext = createContext();

export const CartProvider = ({ children }) => {

  // Load cart from localStorage
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("foodie-cart");

      if (!savedCart) return [];

      const parsedCart = JSON.parse(savedCart);

      return Array.isArray(parsedCart) ? parsedCart : [];
    } catch (error) {
      console.error("Cart Loading Error:", error);
      return [];
    }
  });

  // Save cart whenever cart changes
  useEffect(() => {
    try {
      localStorage.setItem("foodie-cart", JSON.stringify(cartItems));
    } catch (error) {
      console.error("Cart Saving Error:", error);
    }
  }, [cartItems]);

  // Add food to cart
  const addToCart = (food, quantity = 1) => {
    if (!food || !food._id || food.isAvailable === false) return;

    const validQuantity = Math.max(1, Math.floor(Number(quantity) || 1));

    setCartItems((prevItems) => {
      const existingItem = prevItems.find(
        (item) => item._id === food._id
      );

      if (existingItem) {
        return prevItems.map((item) =>
          item._id === food._id
            ? {
                ...item,
                ...food,
                quantity: (Number(item.quantity) || 0) + validQuantity,
              }
            : item
        );
      }

      return [
        ...prevItems,
        {
          ...food,
          quantity: validQuantity,
        },
      ];
    });
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item._id === id
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item._id === id
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove item completely
  const removeFromCart = (id) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item._id !== id)
    );
  };

  // Clear entire cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Calculate total quantity
  const cartCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  // Calculate total price
  const cartTotal = Math.round(cartItems.reduce(
    (total, item) =>
      total +
      getFoodPricing(item).finalPrice * (Number(item.quantity) || 0),
    0
  ) * 100) / 100;
  const cartOriginalTotal = Math.round(cartItems.reduce(
    (total, item) =>
      total +
      getFoodPricing(item).originalPrice * (Number(item.quantity) || 0),
    0
  ) * 100) / 100;
  const cartDiscount = Math.round((cartOriginalTotal - cartTotal) * 100) / 100;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        cartOriginalTotal,
        cartDiscount,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Custom hook
export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};
