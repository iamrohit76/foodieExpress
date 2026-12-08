import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Database,
  Globe,
  LogOut,
  Mail,
  RefreshCw,
  Server,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import {
  AdminAuthError,
  adminFetch,
  clearAdminSession,
  getStoredAdmin,
} from "../services/adminApi";

const AdminSettings = () => {
  const navigate = useNavigate();
  const storedAdmin = getStoredAdmin();

  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("adminSidebarCollapsed") === "true";
    } catch {
      return false;
    }
  });
  const [preferenceSaved, setPreferenceSaved] = useState(false);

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

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await adminFetch("/admin/settings");
      setSettings(data.settings || null);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to load system settings.");
    } finally {
      setLoading(false);
    }
  }, [handleAuthRedirect]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleLogout = () => {
    clearAdminSession();
    navigate("/admin/login", { replace: true });
  };

  const handleSidebarDefaultChange = (nextValue) => {
    setSidebarCollapsed(nextValue);
    try {
      localStorage.setItem("adminSidebarCollapsed", String(nextValue));
      setPreferenceSaved(true);
      setTimeout(() => setPreferenceSaved(false), 2500);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AdminLayout
      title="Settings"
      subtitle="Admin account, backend runtime status, and panel preferences"
      onRefresh={fetchSettings}
      refreshing={loading}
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
                onClick={fetchSettings}
                className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-red-700 ring-1 ring-red-200"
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Admin Profile & Session */}
          <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600 text-white shadow-xs">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Admin Account
                </h2>
                <p className="text-xs text-gray-500">
                  Authenticated administrator session
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-xl bg-gray-50 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500">Email</span>
                <span className="font-semibold text-gray-900">
                  {settings?.adminEmail ||
                    storedAdmin?.email ||
                    "admin@foodieexpress.com"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500">Role</span>
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                  Administrator
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500">Session</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={14} />
                  Active JWT
                </span>
              </div>
            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <h3 className="text-sm font-bold text-gray-900">
                Layout Preference
              </h3>
              <label className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm">
                <span className="font-medium text-gray-700">
                  Start with compact sidebar on desktop
                </span>
                <input
                  type="checkbox"
                  checked={sidebarCollapsed}
                  onChange={(e) => handleSidebarDefaultChange(e.target.checked)}
                  className="h-4 w-4 accent-orange-600"
                />
              </label>
              {preferenceSaved && (
                <p className="mt-2 text-xs font-medium text-emerald-600">
                  Preference saved. Reload or toggle sidebar to apply.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut size={16} />
              Logout from Admin Panel
            </button>
          </section>

          {/* Live System Configuration */}
          <section className="rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  System & Backend Status
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  Live runtime configuration reported by the Express backend
                </p>
              </div>
              {loading && (
                <RefreshCw size={18} className="animate-spin text-orange-600" />
              )}
            </div>

            {loading && !settings ? (
              <div className="mt-6 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 animate-pulse rounded-xl bg-gray-100"
                  />
                ))}
              </div>
            ) : settings ? (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <Database size={14} className="text-orange-600" />
                    MongoDB Status
                  </div>
                  <p className="mt-2 text-sm font-bold text-emerald-700">
                    {settings.databaseStatus}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <Server size={14} className="text-orange-600" />
                    Runtime Environment
                  </div>
                  <p className="mt-2 text-sm font-bold capitalize text-gray-900">
                    {settings.environment} (Port {settings.port})
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <Globe size={14} className="text-orange-600" />
                    Configured Client Origin
                  </div>
                  <p className="mt-2 truncate text-sm font-semibold text-gray-900">
                    {settings.clientUrl}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <Mail size={14} className="text-orange-600" />
                    SMTP Password Reset Email
                  </div>
                  <p className="mt-2 text-sm font-semibold text-gray-900">
                    {settings.smtpConfigured
                      ? "Configured"
                      : "Development fallback link"}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <Truck size={14} className="text-orange-600" />
                    Demo Tracking Mode
                  </div>
                  <p className="mt-2 text-sm font-semibold text-gray-900">
                    {settings.demoTrackingEnabled ? "Enabled" : "Disabled"}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <ShieldCheck size={14} className="text-orange-600" />
                    Payment & Currency
                  </div>
                  <p className="mt-2 text-sm font-semibold text-gray-900">
                    {settings.paymentMethod} · {settings.currency} (₹)
                  </p>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
