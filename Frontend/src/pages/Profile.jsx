
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Calendar,
  LogOut,
  ArrowLeft,
  RefreshCw,
  Pencil,
  Save,
  X,
  CheckCircle,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_BASE = `${API_URL}/api`;

const Profile = () => {
  const navigate = useNavigate();

  const { customer, token, logout, updateCustomer } = useAuth();

  const [profile, setProfile] = useState(customer || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: customer?.name || "",
    phone: customer?.phone || "",
  });

  // Fetch customer profile
  const fetchProfile = useCallback(async () => {
    if (!token) {
      setLoading(false);
      navigate("/login", { replace: true });
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE}/auth/me`, {
        method: "GET",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        navigate("/login", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch profile.");
      }

      setProfile(data.user);

      setFormData({
        name: data.user.name || "",
        phone: data.user.phone || "",
      });

      updateCustomer(data.user);

    } catch (err) {
      console.error("Profile Fetch Error:", err);
      setError(err.message || "Unable to load profile.");
    } finally {
      setLoading(false);
    }
  }, [token, logout, navigate, updateCustomer]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      setFormData((prev) => ({
        ...prev,
        phone: value.replace(/\D/g, "").slice(0, 10),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open edit form
  const handleEdit = () => {
    setFormData({
      name: profile?.name || "",
      phone: profile?.phone || "",
    });

    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: profile?.name || "",
      phone: profile?.phone || "",
    });

    setError("");
    setIsEditing(false);
  };

  // Save updated profile
  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const phone = formData.phone.trim();

    if (name.length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10 digit phone number.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE}/auth/update-profile`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            phone,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        logout();
        navigate("/login", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      // Update local profile
      setProfile(data.user);

      // Update global AuthContext and localStorage
      updateCustomer(data.user);

      setFormData({
        name: data.user.name,
        phone: data.user.phone,
      });

      setIsEditing(false);
      setSuccess("Your profile has been updated successfully!");

    } catch (err) {
      console.error("Update Profile Error:", err);
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Loading screen
  if (loading) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-[60vh] items-center justify-center bg-gray-50">
          <div className="text-center">
            <RefreshCw
              size={36}
              className="mx-auto animate-spin text-orange-500"
            />
            <p className="mt-4 text-gray-500">
              Loading your profile...
            </p>
          </div>
        </div>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gray-50 px-4 py-10">

        <div className="mx-auto max-w-4xl">

          {/* Back Button */}
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-orange-600"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>

          {/* Heading */}
          <div className="mb-8">
            <p className="font-semibold text-orange-500">
              FoodieExpress
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              My Profile
            </h1>

            <p className="mt-2 text-gray-500">
              Manage and view your account information.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
              {error}
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
              <CheckCircle size={20} />
              {success}
            </div>
          )}

          {profile && (
            <div className="overflow-hidden rounded-2xl bg-white shadow-sm">

              {/* Profile Header */}
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-8 text-white sm:px-8">

                <div className="flex flex-wrap items-center gap-5">

                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-orange-600">
                    <User size={42} />
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold">
                      {profile.name}
                    </h2>

                    <p className="mt-1 text-orange-100">
                      FoodieExpress Customer
                    </p>
                  </div>

                </div>

              </div>

              {/* Account Information */}
              <div className="p-6 sm:p-8">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

                  <h3 className="text-xl font-bold text-gray-900">
                    Account Information
                  </h3>

                  {!isEditing && (
                    <button
                      onClick={handleEdit}
                      className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-4 py-2 font-semibold text-orange-600 transition hover:bg-orange-100"
                    >
                      <Pencil size={17} />
                      Edit Profile
                    </button>
                  )}

                </div>

                {/* Edit Form */}
                {isEditing ? (

                  <form onSubmit={handleSave}>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                      {/* Name */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Full Name
                        </label>

                        <div className="relative">
                          <User
                            size={19}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                          />

                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            required
                            minLength={2}
                            className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                          />
                        </div>
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Phone Number
                        </label>

                        <div className="relative">
                          <Phone
                            size={19}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                          />

                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Enter 10 digit phone number"
                            maxLength={10}
                            required
                            className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                          />
                        </div>
                      </div>

                    </div>

                    {/* Email Read Only */}
                    <div className="mt-5">
                      <label className="mb-2 block text-sm font-medium text-gray-700">
                        Email Address
                      </label>

                      <div className="relative">
                        <Mail
                          size={19}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                          type="email"
                          value={profile.email || ""}
                          disabled
                          className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 py-3 pl-11 pr-4 text-gray-500"
                        />
                      </div>

                      <p className="mt-1 text-xs text-gray-400">
                        Email address cannot be changed.
                      </p>
                    </div>

                    {/* Form Buttons */}
                    <div className="mt-7 flex flex-wrap gap-3">

                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {saving ? (
                          <>
                            <RefreshCw size={18} className="animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save size={18} />
                            Save Changes
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
                      >
                        <X size={18} />
                        Cancel
                      </button>

                    </div>

                  </form>

                ) : (

                  /* Profile Details */
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                    {/* Name */}
                    <div className="flex items-center gap-4 rounded-xl border p-4">
                      <div className="rounded-lg bg-orange-100 p-3">
                        <User className="text-orange-600" />
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Full Name
                        </p>

                        <p className="mt-1 font-semibold text-gray-800">
                          {profile.name}
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-center gap-4 rounded-xl border p-4">
                      <div className="rounded-lg bg-blue-100 p-3">
                        <Mail className="text-blue-600" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm text-gray-500">
                          Email Address
                        </p>

                        <p className="mt-1 break-all font-semibold text-gray-800">
                          {profile.email}
                        </p>
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center gap-4 rounded-xl border p-4">
                      <div className="rounded-lg bg-green-100 p-3">
                        <Phone className="text-green-600" />
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Phone Number
                        </p>

                        <p className="mt-1 font-semibold text-gray-800">
                          {profile.phone}
                        </p>
                      </div>
                    </div>

                    {/* Role */}
                    <div className="flex items-center gap-4 rounded-xl border p-4">
                      <div className="rounded-lg bg-purple-100 p-3">
                        <ShieldCheck className="text-purple-600" />
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Account Role
                        </p>

                        <p className="mt-1 font-semibold capitalize text-gray-800">
                          {profile.role}
                        </p>
                      </div>
                    </div>

                  </div>
                )}

                {/* Member Since */}
                <div className="mt-5 flex items-center gap-4 rounded-xl border p-4">

                  <div className="rounded-lg bg-yellow-100 p-3">
                    <Calendar className="text-yellow-600" />
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Member Since
                    </p>

                    <p className="mt-1 font-semibold text-gray-800">
                      {formatDate(profile.createdAt)}
                    </p>
                  </div>

                </div>

                {/* Logout */}
                <div className="mt-8 border-t pt-6">

                  <h3 className="mb-3 font-semibold text-gray-800">
                    Account Actions
                  </h3>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 py-3 font-semibold text-red-600 transition hover:bg-red-100 sm:w-auto sm:px-8"
                  >
                    <LogOut size={19} />
                    Logout
                  </button>

                </div>

              </div>

            </div>
          )}

        </div>

      </main>

      <Footer />
    </>
  );
};

export default Profile;
