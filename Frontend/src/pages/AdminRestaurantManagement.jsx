import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  MapPin,
  Pencil,
  Plus,
  Search,
  Star,
  Store,
  Trash2,
  X,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import { AdminAuthError, adminFetch } from "../services/adminApi";

const PAGE_SIZE = 10;

const initialForm = {
  name: "",
  description: "",
  cuisine: "",
  category: "",
  rating: 0,
  deliveryTime: "",
  deliveryFee: "",
  location: "",
  address: "",
  area: "",
  city: "",
  state: "",
  pincode: "",
  lat: "",
  lng: "",
  image: "",
  isActive: true,
};

const AdminRestaurantManagement = () => {
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");

  // Search, filters & pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cuisineFilter, setCuisineFilter] = useState("All");
  const [page, setPage] = useState(1);

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const handleAuthRedirect = useCallback(
    (err) => {
      if (err instanceof AdminAuthError) {
        navigate("/admin/login", { replace: true });
        return true;
      }
      return false;
    },
    [navigate]
  );

  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await adminFetch("/restaurants/admin/all");
      setRestaurants(data.restaurants || []);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to fetch restaurants.");
    } finally {
      setLoading(false);
    }
  }, [handleAuthRedirect]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAddRestaurant = () => {
    setEditingId(null);
    setForm(initialForm);
    setModalError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEditRestaurant = (restaurant) => {
    setEditingId(restaurant._id);
    setForm({
      name: restaurant.name || "",
      description: restaurant.description || "",
      cuisine: restaurant.cuisine || "",
      category: restaurant.category || "",
      rating: restaurant.rating ?? 0,
      deliveryTime: restaurant.deliveryTime || "",
      deliveryFee:
        restaurant.deliveryFee == null ? "" : String(restaurant.deliveryFee),
      location: restaurant.location || "",
      address: restaurant.address || "",
      area: restaurant.area || "",
      city: restaurant.city || "",
      state: restaurant.state || "",
      pincode: restaurant.pincode || "",
      lat:
        restaurant.coordinates?.lat !== undefined &&
        restaurant.coordinates?.lat !== null
          ? String(restaurant.coordinates.lat)
          : "",
      lng:
        restaurant.coordinates?.lng !== undefined &&
        restaurant.coordinates?.lng !== null
          ? String(restaurant.coordinates.lng)
          : "",
      image: restaurant.image || "",
      isActive: restaurant.isActive ?? true,
    });
    setModalError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setModalError("");
    setForm(initialForm);
  };

  const handleUseCurrentCoordinates = () => {
    if (!navigator.geolocation) {
      setModalError("Geolocation is not supported in this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((previous) => ({
          ...previous,
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6),
        }));
        setModalError("");
      },
      () => {
        setModalError("Unable to retrieve current location from browser.");
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setModalError("");
      setSuccess("");

      if (
        !form.name.trim() ||
        !form.description.trim() ||
        !form.cuisine.trim() ||
        !form.location.trim()
      ) {
        throw new Error(
          "Please fill name, description, cuisine, and location."
        );
      }

      if (
        form.deliveryFee !== "" &&
        (!Number.isFinite(Number(form.deliveryFee)) ||
          Number(form.deliveryFee) < 0)
      ) {
        throw new Error("Please enter a valid delivery fee.");
      }

      if (
        form.rating !== "" &&
        (!Number.isFinite(Number(form.rating)) ||
          Number(form.rating) < 0 ||
          Number(form.rating) > 5)
      ) {
        throw new Error("Rating must be between 0 and 5.");
      }

      if (form.pincode && !/^\d{6}$/.test(form.pincode.trim())) {
        throw new Error("Enter a valid 6-digit PIN code.");
      }

      const latTrimmed = String(form.lat ?? "").trim();
      const lngTrimmed = String(form.lng ?? "").trim();
      let coordinatesPayload;

      if (latTrimmed === "" && lngTrimmed === "") {
        coordinatesPayload = editingId ? null : undefined;
      } else if (latTrimmed === "" || lngTrimmed === "") {
        throw new Error(
          "Please enter both latitude and longitude, or leave both blank."
        );
      } else {
        const latNum = Number(latTrimmed);
        const lngNum = Number(lngTrimmed);
        if (
          !Number.isFinite(latNum) ||
          !Number.isFinite(lngNum) ||
          latNum < -90 ||
          latNum > 90 ||
          lngNum < -180 ||
          lngNum > 180
        ) {
          throw new Error(
            "Coordinates must be valid (latitude -90 to 90, longitude -180 to 180)."
          );
        }
        coordinatesPayload = { lat: latNum, lng: lngNum };
      }

      const restaurantData = {
        name: form.name.trim(),
        description: form.description.trim(),
        cuisine: form.cuisine.trim(),
        category: form.category.trim(),
        deliveryTime: form.deliveryTime.trim(),
        location: form.location.trim(),
        address: form.address.trim(),
        area: form.area.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        image: form.image.trim(),
        isActive: Boolean(form.isActive),
        rating: Number(form.rating) || 0,
        deliveryFee:
          form.deliveryFee === "" ? null : Number(form.deliveryFee),
        ...(coordinatesPayload !== undefined
          ? { coordinates: coordinatesPayload }
          : {}),
      };

      const wasEditing = Boolean(editingId);
      const endpoint = editingId
        ? `/restaurants/${editingId}`
        : "/restaurants";

      await adminFetch(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(restaurantData),
      });

      closeForm();
      await fetchRestaurants();
      setSuccess(
        wasEditing
          ? "Restaurant updated successfully."
          : "Restaurant added successfully."
      );
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setModalError(err.message || "Unable to save restaurant.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRestaurant = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this restaurant?"
    );
    if (!confirmDelete) return;

    try {
      setError("");
      await adminFetch(`/restaurants/${id}`, { method: "DELETE" });
      setRestaurants((previous) =>
        previous.filter((restaurant) => restaurant._id !== id)
      );
      setSuccess("Restaurant deleted successfully.");
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to delete restaurant.");
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      setError("");
      setTogglingId(id);
      const data = await adminFetch(`/restaurants/${id}/toggle`, {
        method: "PATCH",
      });
      setRestaurants((previous) =>
        previous.map((restaurant) =>
          restaurant._id === id ? data.restaurant : restaurant
        )
      );
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to update restaurant status.");
    } finally {
      setTogglingId(null);
    }
  };

  const cuisineOptions = useMemo(() => {
    const unique = new Set();
    restaurants.forEach((r) => {
      (r.cuisine || "")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
        .forEach((c) => unique.add(c));
    });
    return [...unique].sort((a, b) => a.localeCompare(b));
  }, [restaurants]);

  const filteredRestaurants = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return restaurants.filter((restaurant) => {
      const matchesSearch =
        !search ||
        restaurant.name?.toLowerCase().includes(search) ||
        restaurant.cuisine?.toLowerCase().includes(search) ||
        restaurant.location?.toLowerCase().includes(search) ||
        restaurant.address?.toLowerCase().includes(search) ||
        restaurant.area?.toLowerCase().includes(search) ||
        restaurant.category?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && restaurant.isActive) ||
        (statusFilter === "Inactive" && !restaurant.isActive);

      const matchesCuisine =
        cuisineFilter === "All" ||
        (restaurant.cuisine || "")
          .toLowerCase()
          .includes(cuisineFilter.toLowerCase());

      return matchesSearch && matchesStatus && matchesCuisine;
    });
  }, [restaurants, searchTerm, statusFilter, cuisineFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRestaurants.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedRestaurants = filteredRestaurants.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const activeCount = useMemo(
    () => restaurants.filter((restaurant) => restaurant.isActive).length,
    [restaurants]
  );
  const inactiveCount = restaurants.length - activeCount;

  const averageRating = useMemo(() => {
    const rated = restaurants.filter((r) => Number(r.rating) > 0);
    if (!rated.length) return "0.0";
    const total = rated.reduce((sum, r) => sum + Number(r.rating), 0);
    return (total / rated.length).toFixed(1);
  }, [restaurants]);

  const hasValidPreviewCoords = useMemo(() => {
    if (!String(form.lat).trim() || !String(form.lng).trim()) return false;
    const lat = Number(form.lat);
    const lng = Number(form.lng);
    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  }, [form.lat, form.lng]);

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setCuisineFilter("All");
    setPage(1);
  };

  return (
    <AdminLayout
      title="Restaurant Management"
      subtitle="Manage partner restaurants, locations, fees, and active visibility"
      searchValue={searchTerm}
      onSearchChange={(val) => {
        setSearchTerm(val);
        setPage(1);
      }}
      searchPlaceholder="Search by restaurant, cuisine or location..."
      onRefresh={fetchRestaurants}
      refreshing={loading}
      headerActions={
        <button
          type="button"
          onClick={handleAddRestaurant}
          className="flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-orange-600 px-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-orange-700"
        >
          <Plus size={17} />
          Add Restaurant
        </button>
      }
    >
      <div className="min-w-0 space-y-6">
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{error}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchRestaurants}
                className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-100/50"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => setError("")}
                className="rounded-lg p-1 hover:bg-red-100"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {success && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              className="rounded-lg p-1 hover:bg-emerald-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        {loading && restaurants.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs"
              >
                <div className="h-3.5 w-28 rounded bg-gray-200" />
                <div className="mt-4 h-7 w-16 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Total Restaurants
                </p>
                <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                  <Store size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {restaurants.length}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Registered partners
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Active Restaurants
                </p>
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                  <CheckCircle2 size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-emerald-600">
                {activeCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Open for customer orders
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Inactive Restaurants
                </p>
                <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
                  <EyeOff size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-rose-600">
                {inactiveCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Temporarily offline
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Average Rating
                </p>
                <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                  <Star size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {averageRating} / 5
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Across rated partners
              </p>
            </div>
          </div>
        )}

        {/* Search & Filters */}
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-orange-600" />
              <h2 className="text-sm font-bold text-gray-900">
                Search & Filter Restaurants
              </h2>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-orange-600 hover:text-orange-700"
            >
              Reset Filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by restaurant name, cuisine, area, or location..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>

            <select
              value={cuisineFilter}
              onChange={(e) => {
                setCuisineFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by cuisine"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Cuisines</option>
              {cuisineOptions.map((cuisine) => (
                <option key={cuisine} value={cuisine}>
                  {cuisine}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Inactive">Inactive Only</option>
            </select>
          </div>
        </section>

        {/* Restaurants Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Restaurants
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Manage partner profiles, delivery fees, and operational status
              </p>
            </div>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 ring-1 ring-orange-200/60">
              {filteredRestaurants.length} of {restaurants.length} Restaurants
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse items-center gap-4 rounded-xl border border-gray-100 p-3"
                >
                  <div className="h-14 w-14 rounded-xl bg-gray-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-44 rounded bg-gray-200" />
                    <div className="h-3 w-28 rounded bg-gray-100" />
                  </div>
                  <div className="h-6 w-20 rounded-full bg-gray-200" />
                </div>
              ))}
            </div>
          ) : paginatedRestaurants.length === 0 ? (
            <div className="p-12 text-center">
              <Store size={38} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold text-gray-700">
                No restaurants found
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {restaurants.length === 0
                  ? "Add a new restaurant to get started."
                  : "Try adjusting your search or filters."}
              </p>
            </div>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[960px] text-left">
                  <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Restaurant</th>
                      <th className="px-5 py-3.5">Cuisine</th>
                      <th className="px-5 py-3.5">Location</th>
                      <th className="px-5 py-3.5">Delivery Time</th>
                      <th className="px-5 py-3.5">Fee</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 text-sm">
                    {paginatedRestaurants.map((restaurant) => (
                      <tr key={restaurant._id} className="hover:bg-gray-50/80">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3.5">
                            {restaurant.image ? (
                              <img
                                src={restaurant.image}
                                alt={restaurant.name}
                                className="h-14 w-14 shrink-0 rounded-xl border border-gray-100 object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                                <Store size={20} />
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900">
                                {restaurant.name}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                                <span className="inline-flex items-center gap-1 font-medium text-amber-600">
                                  <Star
                                    size={12}
                                    className="fill-amber-400 text-amber-400"
                                  />
                                  {restaurant.rating || 0} / 5
                                </span>
                                {restaurant.category && (
                                  <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-600">
                                    {restaurant.category}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {restaurant.cuisine}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          <span className="flex items-center gap-1.5 font-medium text-gray-800">
                            <MapPin
                              size={14}
                              className="shrink-0 text-orange-500"
                            />
                            {restaurant.area || restaurant.location}
                          </span>
                          <p className="mt-0.5 max-w-xs truncate text-xs text-gray-500">
                            {restaurant.address || restaurant.location}
                          </p>
                          {restaurant.coordinates?.lat != null &&
                            restaurant.coordinates?.lng != null && (
                              <p className="mt-0.5 font-mono text-[11px] text-gray-400">
                                {restaurant.coordinates.lat.toFixed(4)},{" "}
                                {restaurant.coordinates.lng.toFixed(4)}
                              </p>
                            )}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={14} className="text-gray-400" />
                            {restaurant.deliveryTime || "N/A"}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-bold text-gray-900">
                          {restaurant.deliveryFee == null
                            ? "At checkout"
                            : `₹${restaurant.deliveryFee}`}
                        </td>

                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={togglingId === restaurant._id}
                            onClick={() => handleToggleStatus(restaurant._id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                              restaurant.isActive
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 hover:bg-emerald-100"
                                : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70 hover:bg-rose-100"
                            }`}
                          >
                            {restaurant.isActive ? (
                              <Eye size={14} />
                            ) : (
                              <EyeOff size={14} />
                            )}
                            {restaurant.isActive ? "Active" : "Inactive"}
                          </button>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditRestaurant(restaurant)}
                              aria-label={`Edit ${restaurant.name}`}
                              className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                              title="Edit restaurant"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteRestaurant(restaurant._id)
                              }
                              aria-label={`Delete ${restaurant.name}`}
                              className="rounded-lg bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                              title="Delete restaurant"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-3.5">
                  <p className="text-xs text-gray-500">
                    Page {safePage} of {totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <ChevronLeft size={14} />
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Add / Edit Restaurant Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={closeForm}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? "Edit Restaurant" : "Add Restaurant"}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Configure restaurant details, delivery parameters, and location pin
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                className="rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              {modalError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {modalError}
                </div>
              )}

              {/* Basic Information */}
              <div>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Restaurant Name *
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Example: Spice Garden"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Description *
                    </label>
                    <textarea
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      required
                      rows="3"
                      placeholder="Describe your restaurant"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Cuisine *
                    </label>
                    <input
                      name="cuisine"
                      value={form.cuisine}
                      onChange={handleChange}
                      required
                      placeholder="Indian, Chinese, Italian"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Category
                    </label>
                    <input
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      placeholder="Popular, Premium, etc."
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Rating (0–5)
                    </label>
                    <input
                      type="number"
                      name="rating"
                      value={form.rating}
                      onChange={handleChange}
                      min="0"
                      max="5"
                      step="0.1"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Delivery Time
                    </label>
                    <input
                      name="deliveryTime"
                      value={form.deliveryTime}
                      onChange={handleChange}
                      placeholder="25-30 min"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Delivery Fee (₹)
                    </label>
                    <input
                      type="number"
                      name="deliveryFee"
                      value={form.deliveryFee}
                      onChange={handleChange}
                      min="0"
                      placeholder="Leave blank if calculated at checkout"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Restaurant Image URL
                    </label>
                    <input
                      name="image"
                      value={form.image}
                      onChange={handleChange}
                      placeholder="https://example.com/restaurant.jpg"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                </div>

                {form.image && (
                  <img
                    src={form.image}
                    alt="Restaurant image preview"
                    className="mt-3 h-24 w-40 rounded-xl border border-gray-200 object-cover"
                  />
                )}
              </div>

              {/* Location & Coordinates */}
              <div className="border-t border-gray-100 pt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Location & Map Coordinates
                  </h3>
                  <button
                    type="button"
                    onClick={handleUseCurrentCoordinates}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-600 hover:bg-orange-100"
                  >
                    <Crosshair size={13} />
                    Use Current Coordinates
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Location / Service Area *
                    </label>
                    <input
                      name="location"
                      value={form.location}
                      onChange={handleChange}
                      required
                      placeholder="BTM Layout, Bengaluru"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Area
                    </label>
                    <input
                      name="area"
                      value={form.area}
                      onChange={handleChange}
                      placeholder="Neighborhood"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      City
                    </label>
                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Bengaluru"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      State
                    </label>
                    <input
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      placeholder="Karnataka"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      PIN Code
                    </label>
                    <input
                      name="pincode"
                      value={form.pincode}
                      onChange={handleChange}
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6-digit PIN code"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        name="lat"
                        value={form.lat}
                        onChange={handleChange}
                        placeholder="12.9716"
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        name="lng"
                        value={form.lng}
                        onChange={handleChange}
                        placeholder="77.5946"
                        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Full Address
                    </label>
                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      rows="2"
                      placeholder="Street address, building, area"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                </div>

                {hasValidPreviewCoords && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-xs text-gray-600">
                    <span>
                      Tracking Pin: {Number(form.lat).toFixed(5)},{" "}
                      {Number(form.lng).toFixed(5)}
                    </span>
                    <a
                      href={`https://www.google.com/maps?q=${encodeURIComponent(
                        `${form.lat},${form.lng}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-orange-600 hover:text-orange-700"
                    >
                      Verify on Google Maps
                      <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>

              <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-800">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      isActive: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-orange-600"
                />
                Restaurant is active for customers
              </label>

              <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-orange-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Restaurant"
                      : "Add Restaurant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminRestaurantManagement;
