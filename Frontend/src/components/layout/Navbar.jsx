
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ShoppingCart,
  User,
  LogOut,
  Home,
  Utensils,
  Store,
  MapPin,
  Package,
  UserCircle,
  ShieldCheck,
  LifeBuoy,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { customer, isLoggedIn, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const navLinks = [
    { name: "Home", path: "/", icon: Home },
    { name: "Explore Foods", path: "/foods", icon: Utensils },
    { name: "Restaurants", path: "/restaurants", icon: Store },
    { name: "My Orders", path: "/my-orders", icon: Package },
    { name: "Help & Support", path: "/help-support", icon: LifeBuoy },
    { name: "Track Order", path: "/track-order", icon: MapPin },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
      isActive
        ? "bg-orange-50 text-orange-700 shadow-sm ring-1 ring-inset ring-orange-100"
        : "text-gray-600 hover:bg-gray-50 hover:text-orange-600 hover:shadow-sm"
    }`;

  return (
    <nav className="sticky top-0 z-50 isolate border-b border-white/70 bg-gradient-to-r from-white/90 via-white/80 to-orange-50/85 shadow-[0_8px_30px_rgba(124,45,18,0.12)] backdrop-blur-2xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/80 via-white/30 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
      />
      <div className="relative z-10 mx-auto flex min-h-[72px] w-full max-w-[1800px] items-center justify-between gap-6 px-4 py-3 sm:px-6 lg:px-8 2xl:px-12">

        {/* Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 shadow-lg shadow-orange-500/25">
            <Utensils className="text-white" size={23} strokeWidth={2.5} />
          </div>

          <span className="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
            Foodie<span className="bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">Express</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-2 xl:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={linkClass}
            >
              {link.name}
            </NavLink>
          ))}
        </div>

        {/* Desktop Right Side */}
        <div className="hidden items-center gap-4 xl:flex">

          {/* Admin Button */}
          <Link
            to="/admin/login"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/30 active:translate-y-0"
          >
            <ShieldCheck size={18} />
            Admin
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-rose-50 text-orange-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:from-orange-500 hover:to-rose-500 hover:text-white hover:shadow-md active:translate-y-0"
          >
            <ShoppingCart size={23} />

            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Customer Authentication */}
          {isLoggedIn ? (
            <div className="flex items-center gap-4">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-rose-50 px-3 py-1.5 text-gray-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md active:translate-y-0"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                  <UserCircle size={19} />
                </span>

                <span className="max-w-28 truncate text-sm font-semibold">
                  {customer?.name}
                </span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/30 active:translate-y-0"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-600 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gray-50 hover:text-orange-600"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/25 active:translate-y-0"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 xl:hidden">
          <Link
            to="/cart"
            aria-label={`Cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-rose-50 text-orange-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:from-orange-500 hover:to-rose-500 hover:text-white hover:shadow-md active:translate-y-0"
          >
            <ShoppingCart size={23} />

            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1 text-xs text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-rose-50 text-gray-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:from-orange-500 hover:to-rose-500 hover:text-white hover:shadow-md active:translate-y-0"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="absolute left-0 right-0 top-full z-20 max-h-[calc(100dvh-73px)] overflow-y-auto border-t border-gray-100 bg-white px-4 py-4 shadow-lg shadow-gray-900/10 xl:hidden sm:px-6">
          <div className="mx-auto max-w-7xl space-y-2">

            {navLinks.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMenuOpen(false)}
                  className={linkClass}
                >
                  <Icon size={19} />
                  {link.name}
                </NavLink>
              );
            })}

            {/* Mobile Admin Button */}
            <Link
              to="/admin/login"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-3 font-bold text-white shadow-md shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/30 active:translate-y-0"
            >
              <ShieldCheck size={19} />
              Admin Login
            </Link>

            <div className="border-t pt-4">
              {isLoggedIn ? (
                <div className="space-y-4">

                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2 font-semibold text-gray-700 transition-colors hover:bg-gray-50 hover:text-orange-600"
                  >
                    <User size={19} />
                    {customer?.name}
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 font-semibold text-red-600 shadow-sm transition-all duration-200 hover:bg-red-100 hover:shadow-md"
                  >
                    <LogOut size={19} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-xl border border-orange-200 bg-white py-3 text-center font-semibold text-orange-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-50 hover:shadow-md"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 py-3 text-center font-semibold text-white shadow-md shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
