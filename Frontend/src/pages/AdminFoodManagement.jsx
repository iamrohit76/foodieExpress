import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Filter,
  Pencil,
  Plus,
  Search,
  Star,
  Store,
  Tag,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import { AdminAuthError, adminFetch } from "../services/adminApi";
import { getFoodPricing } from "../utils/discounts";

const PAGE_SIZE = 10;

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  type: "Veg",
  image: "",
  rating: 0,
  time: "",
  ingredients: "",
  restaurantId: "",
  isAvailable: true,
  discountType: "percentage",
  discountValue: "0",
  discountStartDate: "",
  discountEndDate: "",
  discountIsActive: false,
  discountRemoved: false,
};

const toDateTimeInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const getDiscountStatus = (food) => {
  const discount = food.discount || {};
  if (!(Number(discount.value) > 0)) return "None";
  const now = new Date();
  if (discount.endDate && new Date(discount.endDate) < now) return "Expired";
  if (discount.startDate && new Date(discount.startDate) > now) return "Future";
  return getFoodPricing(food).isEligible ? "Active" : "Inactive";
};

const AdminFoodManagement = () => {
  const navigate = useNavigate();

  const [foods, setFoods] = useState([]);
  const [restaurants, setRestaurants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters & pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [restaurantFilter, setRestaurantFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");
  const [discountFilter, setDiscountFilter] = useState("All");
  const [page, setPage] = useState(1);

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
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

  const fetchFoods = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await adminFetch("/foods/admin/all", { cache: "no-store" });
      setFoods(data.foods || []);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to fetch foods.");
    } finally {
      setLoading(false);
    }
  }, [handleAuthRedirect]);

  const fetchRestaurants = useCallback(async () => {
    try {
      const data = await adminFetch("/restaurants/admin/all");
      setRestaurants(data.restaurants || []);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError((prev) => prev || err.message || "Unable to fetch restaurants.");
    }
  }, [handleAuthRedirect]);

  const refreshAll = useCallback(() => {
    fetchFoods();
    fetchRestaurants();
  }, [fetchFoods, fetchRestaurants]);

  useEffect(() => {
    fetchFoods();
    fetchRestaurants();
  }, [fetchFoods, fetchRestaurants]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => {
      const shouldActivateDiscount =
        name === "discountValue" &&
        Number(value) > 0 &&
        !(Number(previous.discountValue) > 0);

      return {
        ...previous,
        [name]: value,
        ...(name.startsWith("discount")
          ? { discountRemoved: false }
          : {}),
        ...(shouldActivateDiscount ? { discountIsActive: true } : {}),
      };
    });
  };

  const handleAddFood = () => {
    setEditingId(null);
    setForm(initialForm);
    setModalError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEditFood = (food) => {
    setEditingId(food._id);
    setForm({
      name: food.name || "",
      description: food.description || "",
      price: food.price ?? "",
      category: food.category || "",
      type: food.type || "Veg",
      image: food.image || "",
      rating: food.rating ?? 0,
      time: food.time || "",
      ingredients: Array.isArray(food.ingredients)
        ? food.ingredients.join(", ")
        : "",
      restaurantId:
        typeof food.restaurantId === "object"
          ? food.restaurantId?._id || ""
          : food.restaurantId || "",
      isAvailable: food.isAvailable ?? true,
      discountType: food.discount?.type || "percentage",
      discountValue: food.discount?.value ?? 0,
      discountStartDate: toDateTimeInput(food.discount?.startDate),
      discountEndDate: toDateTimeInput(food.discount?.endDate),
      discountIsActive: food.discount?.isActive ?? false,
      discountRemoved: false,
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setModalError("");
      setSuccess("");

      if (!form.name.trim() || !form.description.trim()) {
        throw new Error("Please enter food name and description.");
      }

      if (
        form.price === "" ||
        Number(form.price) < 0 ||
        !Number.isFinite(Number(form.price))
      ) {
        throw new Error("Please enter a valid food price.");
      }

      if (!form.category.trim()) {
        throw new Error("Please enter a food category.");
      }

      if (!form.image.trim()) {
        throw new Error("Please provide a food image URL.");
      }

      if (
        form.rating === "" ||
        !Number.isFinite(Number(form.rating)) ||
        Number(form.rating) < 0 ||
        Number(form.rating) > 5
      ) {
        throw new Error("Food rating must be between 0 and 5.");
      }

      if (!form.restaurantId) {
        throw new Error("Please select a restaurant.");
      }

      const discountValue = Number(form.discountValue);
      if (!Number.isFinite(discountValue) || discountValue < 0) {
        throw new Error("Discount value cannot be negative.");
      }
      if (form.discountType === "percentage" && discountValue > 100) {
        throw new Error("Percentage discount cannot exceed 100%.");
      }
      if (
        form.discountType === "fixed" &&
        discountValue >= Number(form.price) &&
        discountValue > 0
      ) {
        throw new Error("Fixed discount must be less than the food price.");
      }
      if (
        form.discountStartDate &&
        form.discountEndDate &&
        new Date(form.discountStartDate) >= new Date(form.discountEndDate)
      ) {
        throw new Error("Discount start date must be before the end date.");
      }

      const wasEditing = Boolean(editingId);
      const foodData = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        rating: Number(form.rating),
        category: form.category.trim(),
        image: form.image.trim(),
        ingredients: form.ingredients
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        restaurantId: form.restaurantId,
        discount: form.discountRemoved ? null : {
          type: form.discountType,
          value: discountValue,
          startDate: form.discountStartDate
            ? new Date(form.discountStartDate).toISOString()
            : null,
          endDate: form.discountEndDate
            ? new Date(form.discountEndDate).toISOString()
            : null,
          isActive: Boolean(form.discountIsActive && discountValue > 0),
        },
      };

      const endpoint = editingId ? `/foods/${editingId}` : "/foods";
      const savedData = await adminFetch(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(foodData),
      });

      closeForm();
      if (savedData.food) {
        setFoods((previous) =>
          editingId
            ? previous.map((food) =>
                food._id === editingId ? savedData.food : food
              )
            : [savedData.food, ...previous]
        );
      } else {
        await fetchFoods();
      }
      setSuccess(
        wasEditing
          ? "Food item updated successfully."
          : "Food item added successfully."
      );
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setModalError(err.message || "Unable to save food.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFood = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this food?"
    );
    if (!confirmDelete) return;

    try {
      setError("");
      await adminFetch(`/foods/${id}`, { method: "DELETE" });
      setFoods((previous) => previous.filter((food) => food._id !== id));
      setSuccess("Food item deleted successfully.");
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to delete food.");
    }
  };

  const handleToggleAvailability = async (id) => {
    try {
      setError("");
      setTogglingId(id);
      const data = await adminFetch(`/foods/${id}/toggle`, {
        method: "PATCH",
      });
      setFoods((previous) =>
        previous.map((food) => (food._id === id ? data.food : food))
      );
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to update availability.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleDiscount = async (id) => {
    try {
      setError("");
      setTogglingId(id);
      const data = await adminFetch(`/foods/${id}/discount/toggle`, {
        method: "PATCH",
      });
      setFoods((previous) =>
        previous.map((food) => (food._id === id ? data.food : food))
      );
      setSuccess(data.message);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to update discount status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleRemoveDiscount = () => {
    setForm((previous) => ({
      ...previous,
      discountValue: "0",
      discountIsActive: false,
      discountStartDate: "",
      discountEndDate: "",
      discountRemoved: true,
    }));
  };

  const getFoodRestaurantId = useCallback((food) => {
    if (food.restaurantId && typeof food.restaurantId === "object") {
      return food.restaurantId._id || "";
    }
    return food.restaurantId || "";
  }, []);

  const getRestaurantName = useCallback(
    (food) => {
      if (food.restaurantId && typeof food.restaurantId === "object") {
        return food.restaurantId.name || "Restaurant not found";
      }
      const restaurant = restaurants.find(
        (item) => item._id === food.restaurantId
      );
      return restaurant?.name || "Restaurant not found";
    },
    [restaurants]
  );

  const categories = useMemo(() => {
    const unique = new Set(
      foods.map((f) => f.category?.trim()).filter(Boolean)
    );
    return [...unique].sort((a, b) => a.localeCompare(b));
  }, [foods]);

  const filteredFoods = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return foods.filter((food) => {
      const restId = getFoodRestaurantId(food);
      const restName = getRestaurantName(food).toLowerCase();

      const matchesSearch =
        !search ||
        food.name?.toLowerCase().includes(search) ||
        food.category?.toLowerCase().includes(search) ||
        food.type?.toLowerCase().includes(search) ||
        restName.includes(search);

      const matchesRestaurant =
        restaurantFilter === "All" || restId === restaurantFilter;

      const matchesCategory =
        categoryFilter === "All" || food.category === categoryFilter;

      const matchesType = typeFilter === "All" || food.type === typeFilter;

      const matchesAvailability =
        availabilityFilter === "All" ||
        (availabilityFilter === "Available" && food.isAvailable) ||
        (availabilityFilter === "Unavailable" && !food.isAvailable);
      const pricing = getFoodPricing(food);
      const hasDiscount = Number(food.discount?.value) > 0;
      const matchesDiscount =
        discountFilter === "All" ||
        (discountFilter === "Discounted" && hasDiscount) ||
        (discountFilter === "Non-discounted" && !hasDiscount) ||
        (discountFilter === "Active" && pricing.isEligible) ||
        (discountFilter === "Expired" &&
          hasDiscount &&
          food.discount?.endDate &&
          new Date(food.discount.endDate) < new Date());

      return (
        matchesSearch &&
        matchesRestaurant &&
        matchesCategory &&
        matchesType &&
        matchesAvailability &&
        matchesDiscount
      );
    });
  }, [
    foods,
    searchTerm,
    restaurantFilter,
    categoryFilter,
    typeFilter,
    availabilityFilter,
    discountFilter,
    getFoodRestaurantId,
    getRestaurantName,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredFoods.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedFoods = filteredFoods.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const availableCount = useMemo(
    () => foods.filter((food) => food.isAvailable).length,
    [foods]
  );
  const unavailableCount = foods.length - availableCount;
  const discountPreview = useMemo(
    () =>
      getFoodPricing({
        price: Number(form.price) || 0,
        discount: {
          type: form.discountType,
          value: Number(form.discountValue) || 0,
          isActive: true,
        },
      }),
    [form.price, form.discountType, form.discountValue]
  );
  const discountCurrentlyEligible = getFoodPricing({
    price: Number(form.price) || 0,
    discount: {
      type: form.discountType,
      value: Number(form.discountValue) || 0,
      startDate: form.discountStartDate || null,
      endDate: form.discountEndDate || null,
      isActive: form.discountIsActive,
    },
  }).isEligible;

  const clearFilters = () => {
    setSearchTerm("");
    setRestaurantFilter("All");
    setCategoryFilter("All");
    setTypeFilter("All");
    setAvailabilityFilter("All");
    setDiscountFilter("All");
    setPage(1);
  };

  return (
    <AdminLayout
      title="Food Management"
      subtitle="Add, filter, and manage menu items across restaurants"
      searchValue={searchTerm}
      onSearchChange={(val) => {
        setSearchTerm(val);
        setPage(1);
      }}
      searchPlaceholder="Search food by name, category, restaurant..."
      onRefresh={refreshAll}
      refreshing={loading}
      headerActions={
        <button
          type="button"
          onClick={handleAddFood}
          disabled={restaurants.length === 0}
          className="flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-orange-600 px-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          Add New Food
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
                onClick={refreshAll}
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

        {/* No Restaurants Warning */}
        {!loading && restaurants.length === 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-amber-900">
                No restaurants available yet
              </p>
              <p className="mt-1 text-sm text-amber-700">
                Please add a restaurant first before adding food items.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/admin/restaurants")}
              className="shrink-0 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Go to Restaurants
            </button>
          </div>
        )}

        {/* Summary KPI Cards */}
        {loading && foods.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs"
              >
                <div className="h-3.5 w-24 rounded bg-gray-200" />
                <div className="mt-4 h-7 w-16 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Total Food Items
                </p>
                <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                  <Utensils size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {foods.length}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Across {restaurants.length} restaurants
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Available Items
                </p>
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                  <CheckCircle2 size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-emerald-600">
                {availableCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Visible to customers
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Unavailable Items
                </p>
                <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
                  <EyeOff size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-rose-600">
                {unavailableCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Paused or out of stock
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Menu Categories
                </p>
                <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                  <Tag size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {categories.length}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Distinct food categories
              </p>
            </div>
          </div>
        )}

        {/* Search & Filter Panel */}
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-orange-600" />
              <h2 className="text-sm font-bold text-gray-900">
                Search & Filter Menu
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <div className="relative">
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
                placeholder="Search food name..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>

            <select
              value={restaurantFilter}
              onChange={(e) => {
                setRestaurantFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by restaurant"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Restaurants</option>
              {restaurants.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by type"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">Veg & Non-Veg</option>
              <option value="Veg">Veg Only</option>
              <option value="Non-Veg">Non-Veg Only</option>
            </select>

            <select
              value={availabilityFilter}
              onChange={(e) => {
                setAvailabilityFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by availability"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Availability</option>
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>

            <select
              value={discountFilter}
              onChange={(e) => {
                setDiscountFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by discount"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Food Items</option>
              <option value="Discounted">Discounted Food</option>
              <option value="Non-discounted">Non-Discounted Food</option>
              <option value="Active">Active Discounts</option>
              <option value="Expired">Expired Discounts</option>
            </select>
          </div>
        </section>

        {/* Food Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">All Food Items</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Toggle availability, edit item pricing/details, or remove items
              </p>
            </div>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 ring-1 ring-orange-200/60">
              {filteredFoods.length} of {foods.length} Foods
            </span>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse items-center gap-4 rounded-xl border border-gray-100 p-3"
                >
                  <div className="h-12 w-12 rounded-xl bg-gray-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-40 rounded bg-gray-200" />
                    <div className="h-3 w-28 rounded bg-gray-100" />
                  </div>
                  <div className="h-6 w-20 rounded-full bg-gray-200" />
                </div>
              ))}
            </div>
          ) : paginatedFoods.length === 0 ? (
            <div className="p-12 text-center">
              <Utensils size={38} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold text-gray-700">No food items found</p>
              <p className="mt-1 text-xs text-gray-500">
                {foods.length === 0
                  ? "Add a new food item to get started."
                  : "Try clearing or changing your active filters."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden w-full overflow-x-auto xl:block">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Food</th>
                      <th className="px-5 py-3.5">Restaurant</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Original Price</th>
                      <th className="px-5 py-3.5">Discount</th>
                      <th className="px-5 py-3.5">Final Price</th>
                      <th className="px-5 py-3.5">Discount Status</th>
                      <th className="px-5 py-3.5">Availability</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 text-sm">
                    {paginatedFoods.map((food) => (
                      <tr key={food._id} className="hover:bg-gray-50/80">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3.5">
                            {food.image ? (
                              <img
                                src={food.image}
                                alt={food.name}
                                className="h-12 w-12 shrink-0 rounded-xl border border-gray-100 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                                <Utensils size={18} />
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900">
                                {food.name}
                              </p>
                              <div className="mt-0.5 flex items-center gap-3 text-xs text-gray-500">
                                {food.time && (
                                  <span className="inline-flex items-center gap-1">
                                    <Clock size={12} />
                                    {food.time}
                                  </span>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  <Star
                                    size={12}
                                    className="fill-amber-400 text-amber-400"
                                  />
                                  {food.rating ?? 0}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2 text-gray-700">
                            <Store size={15} className="shrink-0 text-orange-500" />
                            <span>{getRestaurantName(food)}</span>
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                            {food.category}
                          </span>
                        </td>

                        <td
                          className={`px-5 py-3.5 font-medium text-gray-500 ${
                            getFoodPricing(food).isEligible
                              ? "line-through"
                              : ""
                          }`}
                        >
                          ₹{Number(food.price || 0).toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 py-3.5">
                          {Number(food.discount?.value) > 0 ? (
                            <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-700">
                              {food.discount.type === "fixed"
                                ? `₹${Number(food.discount.value).toLocaleString("en-IN")} OFF`
                                : `${Number(food.discount.value)}% OFF`}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </td>

                        <td className="px-5 py-3.5 font-bold text-orange-600">
                          ₹{getFoodPricing(food).finalPrice.toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              getDiscountStatus(food) === "Active"
                                ? "bg-emerald-50 text-emerald-700"
                                : getDiscountStatus(food) === "Expired"
                                  ? "bg-gray-100 text-gray-600"
                                  : getDiscountStatus(food) === "Future"
                                    ? "bg-blue-50 text-blue-700"
                                    : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {getDiscountStatus(food)}
                          </span>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="flex flex-col items-start gap-2">
                            <button
                              type="button"
                              disabled={
                                togglingId === food._id ||
                                !(Number(food.discount?.value) > 0)
                              }
                              onClick={() => handleToggleDiscount(food._id)}
                              aria-label={`${food.discount?.isActive ? "Deactivate" : "Activate"} discount for ${food.name}`}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 ring-1 ring-orange-200/70 hover:bg-orange-100 disabled:opacity-50"
                            >
                              {food.discount?.isActive ? "Discount On" : "Discount Off"}
                            </button>
                            <button
                              type="button"
                              disabled={togglingId === food._id}
                              onClick={() => handleToggleAvailability(food._id)}
                              aria-label={`Set ${food.name} as ${food.isAvailable ? "unavailable" : "available"}`}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                                food.isAvailable
                                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 hover:bg-emerald-100"
                                  : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/70 hover:bg-rose-100"
                              }`}
                            >
                              {food.isAvailable ? <Eye size={14} /> : <EyeOff size={14} />}
                              {food.isAvailable ? "Available" : "Unavailable"}
                            </button>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditFood(food)}
                              aria-label={`Edit ${food.name}`}
                              className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                              title="Edit food"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteFood(food._id)}
                              aria-label={`Delete ${food.name}`}
                              className="rounded-lg bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                              title="Delete food"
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

              {/* Tablet / Mobile Cards */}
              <div className="divide-y divide-gray-100 xl:hidden">
                {paginatedFoods.map((food) => (
                  <article
                    key={food._id}
                    className="p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      {food.image ? (
                        <img
                          src={food.image}
                          alt={food.name}
                          className="h-14 w-14 shrink-0 rounded-xl border border-gray-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                          <Utensils size={20} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-gray-900">
                          {food.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-gray-600">
                          <Store size={13} className="shrink-0 text-orange-500" />
                          {getRestaurantName(food)}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                            {food.category}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                              food.type === "Veg"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-700"
                            }`}
                          >
                            {food.type}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                          {getFoodPricing(food).isEligible && (
                            <span className="text-gray-400 line-through">
                              ₹{Number(food.price || 0).toLocaleString("en-IN")}
                            </span>
                          )}
                          <span className="font-bold text-orange-600">
                            ₹{getFoodPricing(food).finalPrice.toLocaleString("en-IN")}
                          </span>
                          {getFoodPricing(food).isEligible && (
                            <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                              {food.discount.type === "fixed"
                                ? `₹${Number(food.discount.value).toLocaleString("en-IN")} OFF`
                                : `${Number(food.discount.value)}% OFF`}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Discount: {getDiscountStatus(food)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 sm:mt-0 sm:shrink-0 sm:justify-end">
                      <span className="font-bold text-gray-900">
                        {food.type}
                      </span>
                      <button
                        type="button"
                        disabled={
                          togglingId === food._id ||
                          !(Number(food.discount?.value) > 0)
                        }
                        onClick={() => handleToggleDiscount(food._id)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          food.discount?.isActive
                            ? "bg-orange-100 text-orange-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {food.discount?.isActive ? "Discount On" : "Discount Off"}
                      </button>
                      <button
                        type="button"
                        disabled={togglingId === food._id}
                        onClick={() => handleToggleAvailability(food._id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          food.isAvailable
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {food.isAvailable ? (
                          <Eye size={14} />
                        ) : (
                          <EyeOff size={14} />
                        )}
                        {food.isAvailable ? "Available" : "Unavailable"}
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditFood(food)}
                          aria-label={`Edit ${food.name}`}
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFood(food._id)}
                          aria-label={`Delete ${food.name}`}
                          className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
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

      {/* Add / Edit Food Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={closeForm}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? "Edit Food Item" : "Add New Food Item"}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Configure dish information, restaurant assignment, and pricing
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

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {modalError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {modalError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Food Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Example: Paneer Butter Masala"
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
                    placeholder="Describe the dish, flavor profile, or portion size"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-600">
                    <Store size={14} className="text-orange-600" />
                    Restaurant *
                  </label>
                  <select
                    name="restaurantId"
                    value={form.restaurantId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  >
                    <option value="">Select a restaurant</option>
                    {restaurants.map((restaurant) => (
                      <option key={restaurant._id} value={restaurant._id}>
                        {restaurant.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    required
                    placeholder="199"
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
                    Category *
                  </label>
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    placeholder="Example: Pizza, Biryani, Dessert"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Dietary Type *
                  </label>
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  >
                    <option value="Veg">Veg</option>
                    <option value="Non-Veg">Non-Veg</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Preparation Time
                  </label>
                  <input
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    placeholder="20-25 min"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Ingredients (comma-separated)
                  </label>
                  <input
                    name="ingredients"
                    value={form.ingredients}
                    onChange={handleChange}
                    placeholder="Paneer, Butter, Cream, Spices"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Food Image URL *
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      name="image"
                      value={form.image}
                      onChange={handleChange}
                      required
                      placeholder="https://example.com/food-image.jpg"
                      className="flex-1 rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                    {form.image && (
                      <img
                        src={form.image}
                        alt="Food preview"
                        className="h-16 w-24 shrink-0 rounded-xl border border-gray-200 object-cover"
                      />
                    )}
                  </div>
                </div>
              </div>

              <section className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-gray-900">Food Discount</h3>
                    <p className="mt-1 text-xs text-gray-600">
                      Set an optional promotion. Dates and activation are checked on every order.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveDiscount}
                    className="text-xs font-semibold text-red-600 hover:text-red-700"
                  >
                    Remove discount
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-gray-600">
                    Discount Type
                    <select
                      name="discountType"
                      value={form.discountType}
                      onChange={handleChange}
                      className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-normal text-gray-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    >
                      <option value="percentage">Percentage Discount</option>
                      <option value="fixed">Fixed Amount Discount</option>
                    </select>
                  </label>

                  <label className="text-xs font-semibold text-gray-600">
                    Discount {form.discountType === "percentage" ? "Percentage (%)" : "Value (₹)"}
                    <input
                      type="number"
                      name="discountValue"
                      value={form.discountValue}
                      onChange={handleChange}
                      min="0"
                      max={form.discountType === "percentage" ? "100" : undefined}
                      step="0.01"
                      className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-normal text-gray-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </label>

                  <label className="text-xs font-semibold text-gray-600">
                    Discount Start Date
                    <input
                      type="datetime-local"
                      name="discountStartDate"
                      value={form.discountStartDate}
                      onChange={handleChange}
                      className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-normal text-gray-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </label>

                  <label className="text-xs font-semibold text-gray-600">
                    Discount End Date
                    <input
                      type="datetime-local"
                      name="discountEndDate"
                      value={form.discountEndDate}
                      onChange={handleChange}
                      className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-normal text-gray-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-orange-100 bg-white p-3.5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <input
                      type="checkbox"
                      checked={form.discountIsActive}
                      onChange={(e) =>
                        setForm((previous) => ({
                          ...previous,
                          discountIsActive: e.target.checked,
                          discountRemoved: false,
                        }))
                      }
                      className="h-4 w-4 accent-orange-600"
                    />
                    Discount is active
                  </label>
                  <div className="text-right">
                    <p className="text-xs font-medium text-gray-500">Price preview</p>
                    <p className="mt-1 font-bold text-orange-700">
                      {discountPreview.isEligible && (
                        <span className="mr-2 font-medium text-gray-400 line-through">
                          ₹{discountPreview.originalPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                      ₹{discountPreview.finalPrice.toLocaleString("en-IN")}
                      {discountPreview.isEligible && (
                        <span className="ml-2 rounded-full bg-orange-100 px-2 py-1 text-[10px] font-bold text-orange-700">
                          {discountPreview.label}
                        </span>
                      )}
                    </p>
                    {!discountCurrentlyEligible && Number(form.discountValue) > 0 && (
                      <p className="mt-1 text-[11px] text-gray-500">
                        Preview shown for when the discount is active and in schedule
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-800">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      isAvailable: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-orange-600"
                />
                Food item is available for customers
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
                  disabled={saving || restaurants.length === 0}
                  className="rounded-xl bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-orange-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Food"
                      : "Add Food"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminFoodManagement;
