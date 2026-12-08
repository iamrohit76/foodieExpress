
import {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  // Customer data from localStorage
  const [customer, setCustomer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("customer")) || null;
    } catch {
      return null;
    }
  });

  // Customer token from localStorage
  const [token, setToken] = useState(
    () => localStorage.getItem("customerToken") || null
  );

  // Customer login
  const login = useCallback((userData, userToken) => {
    localStorage.setItem("customer", JSON.stringify(userData));
    localStorage.setItem("customerToken", userToken);

    setCustomer(userData);
    setToken(userToken);
  }, []);

  // Update customer details
  const updateCustomer = useCallback((updatedData) => {
    setCustomer((previousCustomer) => {
      const updatedCustomer = {
        ...previousCustomer,
        ...updatedData,
      };

      localStorage.setItem(
        "customer",
        JSON.stringify(updatedCustomer)
      );

      return updatedCustomer;
    });
  }, []);

  // Customer logout
  const logout = useCallback(() => {
    localStorage.removeItem("customer");
    localStorage.removeItem("customerToken");

    setCustomer(null);
    setToken(null);
  }, []);

  const isLoggedIn = Boolean(customer && token);

  return (
    <AuthContext.Provider
      value={{
        customer,
        token,
        isLoggedIn,
        login,
        logout,
        updateCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};

export default AuthContext;
