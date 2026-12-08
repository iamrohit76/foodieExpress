import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Users,
  Utensils,
  UtensilsCrossed,
  X,
} from "lucide-react";
import {
  AdminAuthError,
  adminFetch,
  clearAdminSession,
  getStoredAdmin,
} from "../../services/adminApi";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    to: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Orders",
    to: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Help Desk",
    to: "/admin/help-desk",
    icon: LifeBuoy,
  },
  {
    label: "Food Management",
    to: "/admin/foods",
    icon: Utensils,
  },
  {
    label: "Restaurant Management",
    to: "/admin/restaurants",
    icon: Store,
  },
  {
    label: "Customers",
    to: "/admin/customers",
    icon: Users,
  },
  {
    label: "Analytics & Reports",
    to: "/admin/analytics",
    icon: BarChart3,
  },
  {
    label: "Settings",
    to: "/admin/settings",
    icon: Settings,
  },
];

const ACTIVE_STATUSES = [
  "Placed",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
];

const AdminLayout = ({
  title,
  subtitle = "Manage your FoodieExpress operations in real time",
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search orders, foods, restaurants...",
  onRefresh,
  refreshing = false,
  headerActions = null,
  children,
}) => {
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("adminSidebarCollapsed") === "true";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeOrders, setActiveOrders] = useState([]);
  const [notificationsError, setNotificationsError] = useState("");
  const notificationRef = useRef(null);

  const admin = useMemo(() => getStoredAdmin(), []);
  const adminEmail = admin?.email || "admin@foodieexpress.com";
  const adminInitials = useMemo(() => {
    const localPart = adminEmail.split("@")[0] || "AD";
    return localPart.slice(0, 2).toUpperCase();
  }, [adminEmail]);

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    []
  );

  const handleLogout = useCallback(() => {
    clearAdminSession();
    navigate("/admin/login", { replace: true });
  }, [navigate]);

  const loadNotifications = useCallback(async () => {
    try {
      setNotificationsError("");
      const data = await adminFetch("/admin/orders");
      const active = (data.orders || []).filter((order) =>
        ACTIVE_STATUSES.includes(order.orderStatus)
      );
      setActiveOrders(active);
    } catch (error) {
      if (error instanceof AdminAuthError) {
        handleLogout();
        return;
      }
      setNotificationsError("Unable to load notifications");
    }
  }, [handleLogout]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleCollapse = () => {
    setCollapsed((previous) => {
      const next = !previous;
      try {
        localStorage.setItem("adminSidebarCollapsed", String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const effectiveSearchValue =
    searchValue !== undefined ? searchValue : globalQuery;

  const handleSearchInput = (event) => {
    const value = event.target.value;
    if (onSearchChange) {
      onSearchChange(value);
    } else {
      setGlobalQuery(value);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (onSearchChange) return;
    const trimmed = globalQuery.trim();
    if (trimmed) {
      navigate(`/admin/orders?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/admin/orders");
    }
  };

  const handleRefreshClick = () => {
    loadNotifications();
    if (onRefresh) {
      onRefresh();
    }
  };

  const renderSidebarContent = (isMobile = false) => {
    const isCompact = !isMobile && collapsed;

    return (
      <div className="flex h-full flex-col bg-white">
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-gray-200 px-4 ${
            isCompact ? "justify-center" : "justify-between"
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm">
              <UtensilsCrossed size={20} />
            </div>

            {!isCompact && (
              <div className="min-w-0">
                <span className="block truncate text-base font-bold tracking-tight text-gray-900">
                  FoodieExpress
                </span>
                <span className="block truncate text-xs font-medium text-gray-500">
                  Admin Panel
                </span>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            >
              <X size={20} />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={toggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <ChevronLeft size={18} />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCompact && (
          <div className="flex justify-center border-b border-gray-100 py-2">
            <button
              type="button"
              onClick={toggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav
          aria-label="Admin Navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {!isCompact && (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Main Menu
            </p>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                title={isCompact ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isCompact ? "justify-center" : ""
                  } ${
                    isActive
                      ? "bg-orange-50 font-semibold text-orange-600 shadow-xs ring-1 ring-orange-200/70"
                      : "text-gray-600 hover:bg-gray-100/80 hover:text-gray-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={19}
                      className={`shrink-0 transition-colors ${
                        isActive
                          ? "text-orange-600"
                          : "text-gray-400 group-hover:text-gray-700"
                      }`}
                    />
                    {!isCompact && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Admin Profile & Logout */}
        <div className="shrink-0 border-t border-gray-200 p-3">
          {!isCompact ? (
            <div className="mb-2 flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                {adminInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-900">
                  Admin
                </p>
                <p className="truncate text-xs text-gray-500" title={adminEmail}>
                  {adminEmail}
                </p>
              </div>
            </div>
          ) : (
            <div className="mb-2 flex justify-center">
              <div
                title={adminEmail}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700"
              >
                {adminInitials}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            title={isCompact ? "Logout" : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 ${
              isCompact ? "justify-center" : ""
            }`}
          >
            <LogOut size={18} className="shrink-0" />
            {!isCompact && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-gray-50 text-gray-900">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-gray-200 bg-white transition-all duration-200 lg:block ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Slide-Over Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-gray-200 bg-white shadow-xl transition-transform duration-200 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            {/* Left: Mobile Menu + Title */}
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 lg:hidden"
              >
                <Menu size={20} />
              </button>

              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-gray-500 sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Search, Date, Notifications, Refresh, Actions, Avatar */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <form
                onSubmit={handleSearchSubmit}
                className="relative hidden md:block"
              >
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="search"
                  value={effectiveSearchValue}
                  onChange={handleSearchInput}
                  placeholder={searchPlaceholder}
                  aria-label="Global admin search"
                  className="w-56 rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-100 xl:w-72"
                />
              </form>

              <div className="hidden items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600 xl:flex">
                <Calendar size={14} className="text-orange-600" />
                <span>{formattedDate}</span>
              </div>

              {/* Notifications */}
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen((prev) => !prev);
                    loadNotifications();
                  }}
                  aria-label="Order notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 hover:text-gray-900"
                >
                  <Bell size={18} />
                  {activeOrders.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold text-white">
                      {activeOrders.length > 9 ? "9+" : activeOrders.length}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
                    <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                      <span className="text-sm font-semibold text-gray-900">
                        Active Orders ({activeOrders.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationsOpen(false);
                          navigate("/admin/orders");
                        }}
                        className="text-xs font-semibold text-orange-600 hover:text-orange-700"
                      >
                        View all
                      </button>
                    </div>

                    <div className="max-h-72 divide-y divide-gray-100 overflow-y-auto">
                      {notificationsError ? (
                        <p className="p-4 text-xs text-red-600">
                          {notificationsError}
                        </p>
                      ) : activeOrders.length === 0 ? (
                        <p className="p-4 text-center text-xs text-gray-500">
                          No active orders awaiting action.
                        </p>
                      ) : (
                        activeOrders.slice(0, 5).map((order) => (
                          <button
                            key={order._id}
                            type="button"
                            onClick={() => {
                              setNotificationsOpen(false);
                              navigate("/admin/orders");
                            }}
                            className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-orange-50/50"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-gray-900">
                                #{order._id.slice(-8).toUpperCase()} ·{" "}
                                {order.customer?.name || "Customer"}
                              </p>
                              <p className="mt-0.5 text-[11px] text-gray-500">
                                Status: {order.orderStatus}
                              </p>
                            </div>
                            <span className="shrink-0 text-xs font-bold text-orange-600">
                              ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Refresh */}
              <button
                type="button"
                onClick={handleRefreshClick}
                disabled={refreshing}
                className="flex h-9 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin text-orange-600" : ""}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              {headerActions}

              {/* Profile Badge */}
              <div
                title={adminEmail}
                className="hidden h-9 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-2.5 sm:flex"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-600 text-[11px] font-bold text-white">
                  {adminInitials}
                </div>
                <span className="hidden text-xs font-semibold text-gray-700 xl:inline">
                  Admin
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="admin-management-main min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
