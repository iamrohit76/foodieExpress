
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Customer Pages
import Home from "./pages/Home";
import Foods from "./pages/Foods";
import FoodDetails from "./pages/FoodDetails";
import Restaurants from "./pages/Restaurants";
import RestaurantDetails from "./pages/RestaurantDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
// Admin Pages
import AdminLogin from "./pages/AdminLogin";
import AdminOrders from "./pages/AdminOrders";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminCustomers from "./pages/AdminCustomers";
import AdminSettings from "./pages/AdminSettings";
import AdminFoodManagement from "./pages/AdminFoodManagement";
import AdminRestaurantManagement from "./pages/AdminRestaurantManagement";

// Authentication Pages
import Register from "./pages/Register";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import MyOrders from "./pages/MyOrders";
import HelpSupport from "./pages/HelpSupport";
import SupportTicketDetails from "./pages/SupportTicketDetails";
import AdminHelpDesk from "./pages/AdminHelpDesk";

const OrderTracking = lazy(() => import("./pages/OrderTracking"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

// Protected Admin Route
const AdminProtectedRoute = ({ children }) => {
  const adminToken = localStorage.getItem("adminToken");

  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

function App() {
  return (
    <Suspense
      fallback={
        <main
          role="status"
          className="flex min-h-screen items-center justify-center bg-[#fffaf6] text-sm font-semibold text-orange-700"
        >
          Loading FoodieExpress...
        </main>
      }
    >
      <Routes>
        {/* Customer Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/foods" element={<Foods />} />
        <Route path="/food/:id" element={<FoodDetails />} />
        <Route path="/restaurants" element={<Restaurants />} />
        <Route path="/restaurant/:id" element={<RestaurantDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/track-order" element={<OrderTracking />} />
        <Route path="/help-support" element={<HelpSupport />} />
        <Route path="/support/tickets/:id" element={<SupportTicketDetails />} />

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/foods"
          element={
            <AdminProtectedRoute>
              <AdminFoodManagement />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/restaurants"
          element={
            <AdminProtectedRoute>
              <AdminRestaurantManagement />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <AdminProtectedRoute>
              <AdminOrders />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/customers"
          element={
            <AdminProtectedRoute>
              <AdminCustomers />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/analytics"
          element={
            <AdminProtectedRoute>
              <AdminAnalytics />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <AdminProtectedRoute>
              <AdminSettings />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/help-desk"
          element={
            <AdminProtectedRoute>
              <AdminHelpDesk />
            </AdminProtectedRoute>
          }
        />

        {/* Customer Authentication Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/my-orders" element={<MyOrders />} />

        {/* Invalid Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
