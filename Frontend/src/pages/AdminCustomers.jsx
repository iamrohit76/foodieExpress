import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  IndianRupee,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import { AdminAuthError, adminFetch } from "../services/adminApi";

const PAGE_SIZE = 10;

const AdminCustomers = () => {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [activityFilter, setActivityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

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

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await adminFetch("/admin/customers");
      setCustomers(data.customers || []);
    } catch (err) {
      if (handleAuthRedirect(err)) return;
      setError(err.message || "Unable to fetch customers.");
    } finally {
      setLoading(false);
    }
  }, [handleAuthRedirect]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const matches = customers.filter((customer) => {
      const matchesSearch =
        !query ||
        customer.name?.toLowerCase().includes(query) ||
        customer.email?.toLowerCase().includes(query) ||
        customer.phone?.includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && customer.isActive) ||
        (statusFilter === "Inactive" && !customer.isActive);

      const matchesActivity =
        activityFilter === "All" ||
        (activityFilter === "WithOrders" && customer.totalOrders > 0) ||
        (activityFilter === "NoOrders" && customer.totalOrders === 0);

      return matchesSearch && matchesStatus && matchesActivity;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === "spend") {
        return (b.totalSpending || 0) - (a.totalSpending || 0);
      }
      if (sortBy === "orders") {
        return (b.totalOrders || 0) - (a.totalOrders || 0);
      }
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });
  }, [customers, searchTerm, statusFilter, activityFilter, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedCustomers = filteredCustomers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const summary = useMemo(() => {
    const activeAccounts = customers.filter((c) => c.isActive).length;
    const orderingCustomers = customers.filter((c) => c.totalOrders > 0).length;
    const totalSpending = customers.reduce(
      (sum, c) => sum + Number(c.totalSpending || 0),
      0
    );
    return {
      total: customers.length,
      activeAccounts,
      orderingCustomers,
      totalSpending,
    };
  }, [customers]);

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setActivityFilter("All");
    setSortBy("newest");
    setPage(1);
  };

  return (
    <AdminLayout
      title="Customers"
      subtitle="View registered customer accounts, order counts, and lifetime spending"
      searchValue={searchTerm}
      onSearchChange={(val) => {
        setSearchTerm(val);
        setPage(1);
      }}
      searchPlaceholder="Search customers by name, email, or phone..."
      onRefresh={fetchCustomers}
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
                onClick={fetchCustomers}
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

        {/* KPI Cards */}
        {loading && customers.length === 0 ? (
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
                  Total Customers
                </p>
                <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
                  <Users size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {summary.total}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Registered customer accounts
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Active Accounts
                </p>
                <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                  <CheckCircle2 size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-emerald-600">
                {summary.activeAccounts}
              </p>
              <p className="mt-1 text-xs text-gray-500">Enabled accounts</p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Customers With Orders
                </p>
                <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                  <ShoppingBag size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                {summary.orderingCustomers}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Placed at least 1 order
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Registered Spend
                </p>
                <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                  <IndianRupee size={18} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">
                ₹{summary.totalSpending.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Delivered order spend
              </p>
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <section className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-orange-600" />
              <h2 className="text-sm font-bold text-gray-900">
                Search & Filter Customers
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
                placeholder="Name, email, or phone..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by account status"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Account Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              value={activityFilter}
              onChange={(e) => {
                setActivityFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by order activity"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="All">All Order Activity</option>
              <option value="WithOrders">With Orders</option>
              <option value="NoOrders">No Orders Yet</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              aria-label="Sort customers"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:bg-white"
            >
              <option value="newest">Sort: Newest Registered</option>
              <option value="spend">Sort: Highest Spending</option>
              <option value="orders">Sort: Most Orders</option>
            </select>
          </div>
        </section>

        {/* Customers Table */}
        <section className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Registered Customers
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Customer contact details, order volume, and delivered spend
              </p>
            </div>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 ring-1 ring-orange-200/60">
              {filteredCustomers.length} of {customers.length} Customers
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-orange-600"
              />
              <p className="mt-3 text-sm text-gray-500">
                Loading customers...
              </p>
            </div>
          ) : paginatedCustomers.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={38} className="mx-auto mb-3 text-gray-300" />
              <p className="font-semibold text-gray-700">No customers found</p>
              <p className="mt-1 text-xs text-gray-500">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            <>
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[880px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <tr>
                      <th className="px-5 py-3.5">Customer Name</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Phone Number</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Total Orders</th>
                      <th className="px-5 py-3.5 text-right">Total Spending</th>
                      <th className="px-5 py-3.5 text-right">
                        Registration Date
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {paginatedCustomers.map((customer) => {
                      const initials = (customer.name || "C")
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase();

                      return (
                        <tr
                          key={customer._id}
                          className="hover:bg-gray-50/80"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                {initials}
                              </div>
                              <span className="font-semibold text-gray-900">
                                {customer.name}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            <span className="inline-flex items-center gap-1.5">
                              <Mail size={14} className="text-gray-400" />
                              {customer.email}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            <span className="inline-flex items-center gap-1.5">
                              <Phone size={14} className="text-gray-400" />
                              {customer.phone}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                customer.isActive
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-rose-50 text-rose-700"
                              }`}
                            >
                              {customer.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right font-semibold text-gray-900">
                            {customer.totalOrders}
                          </td>

                          <td className="px-5 py-4 text-right font-bold text-gray-900">
                            ₹
                            {Number(
                              customer.totalSpending || 0
                            ).toLocaleString("en-IN")}
                          </td>

                          <td className="px-5 py-4 text-right text-xs text-gray-500">
                            {customer.createdAt
                              ? new Intl.DateTimeFormat("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }).format(new Date(customer.createdAt))
                              : "N/A"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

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
    </AdminLayout>
  );
};

export default AdminCustomers;
