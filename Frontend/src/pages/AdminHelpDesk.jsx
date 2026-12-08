import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit3,
  Eye,
  EyeOff,
  LifeBuoy,
  LockKeyhole,
  MessageSquareText,
  Plus,
  Search,
  Send,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import SupportAttachmentInput from "../components/support/SupportAttachmentInput";
import { AdminAuthError, adminFetch } from "../services/adminApi";

const STATUSES = ["Open", "In Progress", "Waiting for Customer", "Resolved", "Closed"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const CATEGORIES = [
  "Order Related Issue",
  "Delayed Delivery",
  "Missing Food Items",
  "Wrong Order Received",
  "Food Quality Issue",
  "Payment Related Issue",
  "Refund Request",
  "Restaurant Related Issue",
  "Account Related Issue",
  "Other Issues",
];
const CHART_COLORS = ["#f97316", "#fb7185", "#f59e0b", "#22c55e", "#64748b"];
const PAGE_SIZE = 10;

const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(value))
    : "—";

const statusClass = (status) => {
  if (status === "Resolved" || status === "Closed") return "bg-emerald-50 text-emerald-700";
  if (status === "Waiting for Customer") return "bg-amber-50 text-amber-700";
  if (status === "In Progress") return "bg-sky-50 text-sky-700";
  return "bg-orange-50 text-orange-700";
};

const priorityClass = (priority) => {
  if (priority === "Urgent") return "bg-red-50 text-red-700";
  if (priority === "High") return "bg-orange-50 text-orange-700";
  if (priority === "Low") return "bg-gray-100 text-gray-600";
  return "bg-amber-50 text-amber-700";
};

const AdminHelpDesk = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("tickets");
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [ticketLoading, setTicketLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState("7days");
  const [statsError, setStatsError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");
  const [ticketError, setTicketError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [sort, setSort] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [ticketId, setTicketId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [reply, setReply] = useState("");
  const [internalNote, setInternalNote] = useState(false);
  const [replyAttachment, setReplyAttachment] = useState(null);
  const [sendingReply, setSendingReply] = useState(false);
  const [faqData, setFaqData] = useState({ faqs: [], categories: [] });
  const [faqLoading, setFaqLoading] = useState(false);
  const [faqError, setFaqError] = useState("");
  const [faqSuccess, setFaqSuccess] = useState("");
  const [faqSaving, setFaqSaving] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState(null);
  const [faqForm, setFaqForm] = useState({
    question: "",
    answer: "",
    category: "",
    isActive: true,
  });

  const handleAuthError = useCallback(
    (error) => {
      if (error instanceof AdminAuthError) {
        navigate("/admin/login", { replace: true });
        return true;
      }
      return false;
    },
    [navigate]
  );

  const query = useMemo(() => {
    const params = new URLSearchParams({
      page: String(pagination.page || 1),
      limit: String(PAGE_SIZE),
      sort,
    });
    if (search.trim()) params.set("search", search.trim());
    if (statusFilter) params.set("status", statusFilter);
    if (categoryFilter) params.set("category", categoryFilter);
    if (priorityFilter) params.set("priority", priorityFilter);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    return params.toString();
  }, [categoryFilter, endDate, pagination.page, priorityFilter, search, sort, startDate, statusFilter]);

  const loadTickets = useCallback(async () => {
    try {
      const data = await adminFetch(`/admin/support/tickets?${query}`);
      setTickets(data.tickets || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      setTicketError("");
    } catch (error) {
      if (handleAuthError(error)) return;
      setTicketError(error.message || "Unable to load support tickets.");
    } finally {
      setTicketLoading(false);
      setRefreshing(false);
    }
  }, [handleAuthError, query]);

  const loadStats = useCallback(async () => {
    try {
      const data = await adminFetch("/admin/support/tickets/stats");
      setStats(data.stats);
      setStatsError("");
    } catch (error) {
      if (handleAuthError(error)) return;
      setStatsError(error.message || "Unable to load ticket statistics.");
    }
  }, [handleAuthError]);

  const loadAnalytics = useCallback(async () => {
    try {
      const params = new URLSearchParams({ range: analyticsRange });
      if (analyticsRange === "custom" && startDate && endDate) {
        params.set("startDate", startDate);
        params.set("endDate", endDate);
      }
      const data = await adminFetch(`/admin/support/tickets/analytics?${params}`);
      setAnalytics(data.analytics);
      setAnalyticsError("");
    } catch (error) {
      if (handleAuthError(error)) return;
      setAnalyticsError(error.message || "Unable to load support analytics.");
    }
  }, [analyticsRange, endDate, handleAuthError, startDate]);

  const loadFaqs = useCallback(async () => {
    try {
      const data = await adminFetch("/admin/faqs");
      setFaqData({ faqs: data.faqs || [], categories: data.categories || [] });
      setFaqError("");
    } catch (error) {
      if (handleAuthError(error)) return;
      setFaqError(error.message || "Unable to load FAQs.");
    } finally {
      setFaqLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    const timeout = window.setTimeout(loadTickets, 250);
    return () => window.clearTimeout(timeout);
  }, [loadTickets]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (activeTab === "analytics") loadAnalytics();
  }, [activeTab, loadAnalytics]);

  useEffect(() => {
    if (activeTab === "faqs") loadFaqs();
  }, [activeTab, loadFaqs]);

  const loadTicketDetail = useCallback(async () => {
    if (!ticketId) return;
    try {
      const data = await adminFetch(`/admin/support/tickets/${ticketId}`);
      setSelected(data);
      setDetailError("");
    } catch (error) {
      if (handleAuthError(error)) return;
      setDetailError(error.message || "Unable to load this ticket.");
    } finally {
      setDetailLoading(false);
    }
  }, [handleAuthError, ticketId]);

  useEffect(() => {
    loadTicketDetail();
  }, [loadTicketDetail]);

  useEffect(() => {
    if (!ticketId) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") setTicketId(null);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [ticketId]);

  const refresh = () => {
    setRefreshing(true);
    loadTickets();
    loadStats();
    if (activeTab === "analytics") loadAnalytics();
    if (activeTab === "faqs") loadFaqs();
  };

  const setTicketValue = async (field, value) => {
    if (!selected?.ticket?._id) return;
    setDetailError("");
    try {
      const data = await adminFetch(
        `/admin/support/tickets/${selected.ticket._id}/${field}`,
        { method: "PATCH", body: JSON.stringify({ [field]: value }) }
      );
      setSelected((previous) => ({ ...previous, ticket: data.ticket }));
      loadTickets();
      loadStats();
    } catch (error) {
      if (handleAuthError(error)) return;
      setDetailError(error.message || `Unable to update ticket ${field}.`);
    }
  };

  const setTicketAssignee = async (assignedTo) => {
    if (!selected?.ticket?._id) return;
    setDetailError("");
    try {
      const data = await adminFetch(
        `/admin/support/tickets/${selected.ticket._id}/assignee`,
        { method: "PATCH", body: JSON.stringify({ assignedTo }) }
      );
      setSelected((previous) => ({ ...previous, ticket: data.ticket }));
      loadTickets();
    } catch (error) {
      if (handleAuthError(error)) return;
      setDetailError(error.message || "Unable to update ticket assignment.");
    }
  };

  const sendAdminMessage = async (event) => {
    event.preventDefault();
    if (!reply.trim() || !selected?.ticket?._id) return;
    setSendingReply(true);
    setDetailError("");
    try {
      let body;
      if (replyAttachment) {
        body = new FormData();
        body.append("message", reply);
        body.append("isInternal", String(internalNote));
        body.append("attachment", replyAttachment);
      } else {
        body = JSON.stringify({ message: reply, isInternal: internalNote });
      }
      await adminFetch(`/admin/support/tickets/${selected.ticket._id}/messages`, {
        method: "POST",
        body,
      });
      setReply("");
      setInternalNote(false);
      setReplyAttachment(null);
      await loadTicketDetail();
      loadTickets();
      loadStats();
    } catch (error) {
      if (handleAuthError(error)) return;
      setDetailError(error.message || "Unable to send the support message.");
    } finally {
      setSendingReply(false);
    }
  };

  const saveFaq = async (event) => {
    event.preventDefault();
    setFaqError("");
    setFaqSuccess("");
    setFaqSaving(true);
    try {
      const endpoint = editingFaqId
        ? `/admin/faqs/${editingFaqId}`
        : "/admin/faqs";
      const data = await adminFetch(endpoint, {
        method: editingFaqId ? "PUT" : "POST",
        body: JSON.stringify(faqForm),
      });
      setFaqSuccess(data.message || "FAQ saved.");
      setFaqForm({ question: "", answer: "", category: "", isActive: true });
      setEditingFaqId(null);
      await loadFaqs();
    } catch (error) {
      if (handleAuthError(error)) return;
      setFaqError(error.message || "Unable to save this FAQ.");
    } finally {
      setFaqSaving(false);
    }
  };

  const editFaq = (faq) => {
    setFaqSuccess("");
    setFaqError("");
    setEditingFaqId(faq._id);
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      isActive: faq.isActive,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleFaq = async (faq) => {
    try {
      await adminFetch(`/admin/faqs/${faq._id}`, {
        method: "PUT",
        body: JSON.stringify({ ...faq, isActive: !faq.isActive }),
      });
      loadFaqs();
    } catch (error) {
      if (handleAuthError(error)) return;
      setFaqError(error.message || "Unable to update FAQ visibility.");
    }
  };

  const removeFaq = async (faq) => {
    if (!window.confirm(`Delete “${faq.question}”?`)) return;
    try {
      await adminFetch(`/admin/faqs/${faq._id}`, { method: "DELETE" });
      setFaqSuccess("FAQ deleted.");
      loadFaqs();
    } catch (error) {
      if (handleAuthError(error)) return;
      setFaqError(error.message || "Unable to delete this FAQ.");
    }
  };

  const analyticsTimeline = useMemo(() => {
    const daily = new Map();
    (analytics?.created || []).forEach((item) => {
      daily.set(item._id, { date: item._id, created: item.count, resolved: 0 });
    });
    (analytics?.resolved || []).forEach((item) => {
      const entry = daily.get(item._id) || { date: item._id, created: 0, resolved: 0 };
      entry.resolved = item.count;
      daily.set(item._id, entry);
    });
    return [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
  }, [analytics]);

  const ticket = selected?.ticket;
  const ticketMessages = selected?.messages || [];
  const openTicket = (id) => {
    setSelected(null);
    setDetailError("");
    setDetailLoading(true);
    setTicketId(id);
  };
  const closeTicket = () => {
    setTicketId(null);
    setSelected(null);
    setDetailLoading(false);
  };

  return (
    <AdminLayout
      title="Help Desk"
      subtitle="Manage customer conversations, resolve issues, and keep help articles up to date"
      refreshing={refreshing}
      onRefresh={refresh}
      headerActions={
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700"
        >
          <LifeBuoy size={17} /> Refresh
        </button>
      }
    >
      <div className="space-y-6 p-4 sm:p-6">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-gray-100 bg-white p-2 shadow-sm">
          {[
            { id: "tickets", label: "Tickets", icon: Ticket },
            { id: "analytics", label: "Analytics", icon: BarChart3 },
            { id: "faqs", label: "FAQ management", icon: MessageSquareText },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${activeTab === id ? "bg-orange-600 text-white shadow-sm" : "text-gray-600 hover:bg-orange-50 hover:text-orange-700"}`}
            >
              <Icon size={17} /> {label}
            </button>
          ))}
        </div>

        {activeTab === "tickets" && (
          <>
            <section aria-label="Support ticket statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Total tickets", value: stats?.total, icon: Ticket, color: "text-orange-600 bg-orange-50" },
                { label: "Open / in progress", value: (stats?.open || 0) + (stats?.inProgress || 0), icon: Clock3, color: "text-sky-600 bg-sky-50" },
                { label: "Waiting for customer", value: stats?.waiting, icon: MessageSquareText, color: "text-amber-600 bg-amber-50" },
                { label: "Urgent and active", value: stats?.urgent, icon: AlertCircle, color: "text-red-600 bg-red-50" },
              ].map(({ label, value, icon: Icon, color }) => (
                <article key={label} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-gray-500">{label}</p>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon size={19} /></span>
                  </div>
                  <p className="mt-4 text-3xl font-black text-gray-900">{value ?? "—"}</p>
                </article>
              ))}
            </section>
            {statsError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{statsError}</p>}

            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
                  <div>
                    <h2 className="text-lg font-extrabold text-gray-900">Customer tickets</h2>
                    <p className="mt-1 text-sm text-gray-500">{pagination.total || 0} total requests</p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    <label className="relative sm:col-span-2 xl:col-span-2">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input value={search} onChange={(event) => { setSearch(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} placeholder="Search ID, subject…" className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-400" />
                    </label>
                    <select aria-label="Filter by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm">
                      <option value="">All statuses</option>
                      {STATUSES.map((status) => <option key={status}>{status}</option>)}
                    </select>
                    <select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => { setPriorityFilter(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm">
                      <option value="">All priorities</option>
                      {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
                    </select>
                    <select aria-label="Filter by category" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm">
                      <option value="">All categories</option>
                      {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                    </select>
                    <select aria-label="Sort tickets" value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm">
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                    </select>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500">Created date:</span>
                  <input aria-label="Start date filter" type="date" value={startDate} onChange={(event) => { setStartDate(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-lg border border-gray-200 px-2.5 py-2 text-xs" />
                  <span className="text-xs text-gray-400">to</span>
                  <input aria-label="End date filter" type="date" value={endDate} onChange={(event) => { setEndDate(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} className="rounded-lg border border-gray-200 px-2.5 py-2 text-xs" />
                  {(startDate || endDate) && <button type="button" onClick={() => { setStartDate(""); setEndDate(""); }} className="text-xs font-bold text-orange-700 hover:underline">Clear dates</button>}
                </div>
              </div>
              {ticketError && <p role="alert" className="m-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{ticketError}</p>}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-3">Ticket</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Category</th>
                      <th className="px-5 py-3">Priority</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Created</th>
                      <th className="px-5 py-3 text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {ticketLoading ? (
                      <tr><td colSpan="7" className="px-5 py-12 text-center text-gray-500">Loading support tickets…</td></tr>
                    ) : tickets.length ? tickets.map((item) => (
                      <tr key={item._id} className="cursor-pointer transition hover:bg-orange-50/50" onClick={() => openTicket(item._id)}>
                        <td className="px-5 py-4">
                          <span className="font-bold text-orange-700">{item.ticketId}</span>
                          <span className="mt-1 block max-w-xs truncate font-semibold text-gray-900">{item.subject}</span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="block font-semibold text-gray-800">{item.userId?.name || "Customer"}</span>
                          <span className="mt-0.5 block text-xs text-gray-500">{item.userId?.email || "—"}</span>
                        </td>
                        <td className="px-5 py-4 text-gray-600">{item.category}</td>
                        <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${priorityClass(item.priority)}`}>{item.priority}</span></td>
                        <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusClass(item.status)}`}>{item.status}</span></td>
                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">{formatDate(item.createdAt)}</td>
                        <td className="px-5 py-4 text-right"><button type="button" aria-label={`View ${item.ticketId}`} onClick={(event) => { event.stopPropagation(); openTicket(item._id); }} className="rounded-lg p-2 text-orange-600 hover:bg-orange-100"><Eye size={17} /></button></td>
                      </tr>
                    )) : (
                      <tr><td colSpan="7" className="px-5 py-12 text-center">
                        <Ticket className="mx-auto text-gray-300" size={30} />
                        <p className="mt-3 font-semibold text-gray-700">No tickets match these filters</p>
                        <p className="mt-1 text-sm text-gray-500">Try changing or clearing the filters.</p>
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 text-sm text-gray-500 sm:px-5">
                <span>Page {pagination.page || 1} of {Math.max(pagination.pages || 1, 1)}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={(pagination.page || 1) <= 1} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 font-semibold text-gray-700 disabled:opacity-40"><ChevronLeft size={16} /> Previous</button>
                  <button type="button" disabled={(pagination.page || 1) >= (pagination.pages || 1)} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 font-semibold text-gray-700 disabled:opacity-40">Next <ChevronRight size={16} /></button>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "analytics" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <div>
                <h2 className="text-lg font-extrabold text-gray-900">Support performance</h2>
                <p className="mt-1 text-sm text-gray-500">Ticket volume and resolution data from MongoDB.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="analytics-range" className="text-sm font-semibold text-gray-600">Date range</label>
                <select id="analytics-range" value={analyticsRange} onChange={(event) => setAnalyticsRange(event.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm">
                  <option value="today">Today</option>
                  <option value="7days">Last 7 days</option>
                  <option value="30days">Last 30 days</option>
                  <option value="thisMonth">This month</option>
                  <option value="custom">Custom range</option>
                </select>
                {analyticsRange === "custom" && <>
                  <input aria-label="Analytics start date" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="rounded-lg border border-gray-200 px-2 py-2 text-sm" />
                  <input aria-label="Analytics end date" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="rounded-lg border border-gray-200 px-2 py-2 text-sm" />
                  <button type="button" onClick={loadAnalytics} className="rounded-lg bg-orange-600 px-3 py-2 text-sm font-bold text-white">Apply</button>
                </>}
              </div>
            </div>
            {analyticsError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{analyticsError}</p>}
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)]">
              <article className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                <h3 className="font-extrabold text-gray-900">Tickets created and resolved</h3>
                <p className="mt-1 text-sm text-gray-500">Daily ticket counts in the selected range.</p>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsTimeline} margin={{ top: 8, right: 12, bottom: 4, left: -16 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="created" name="Created" stroke="#f97316" strokeWidth={3} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" strokeWidth={3} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </article>
              <article className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                <h3 className="font-extrabold text-gray-900">Tickets by status</h3>
                <p className="mt-1 text-sm text-gray-500">Current status distribution for created tickets.</p>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analytics?.statuses || []} dataKey="count" nameKey="_id" innerRadius={58} outerRadius={94} paddingAngle={3}>
                        {(analytics?.statuses || []).map((entry, index) => <Cell key={entry._id} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </article>
              <article className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                <h3 className="font-extrabold text-gray-900">Tickets by category</h3>
                <p className="mt-1 text-sm text-gray-500">Most common customer support topics.</p>
                <div className="mt-4 h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics?.categories || []} layout="vertical" margin={{ top: 5, right: 16, bottom: 5, left: 16 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis type="category" dataKey="_id" width={150} tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Tickets" fill="#f97316" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </article>
              <div className="space-y-5">
                <article className="rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-500 to-rose-500 p-6 text-white shadow-md">
                  <p className="text-sm font-semibold text-orange-50">Average resolution time</p>
                  <p className="mt-3 text-4xl font-black">{Number(analytics?.averageResolutionHours || 0).toFixed(1)} <span className="text-xl">hrs</span></p>
                  <p className="mt-2 text-sm text-orange-50">Average time to resolve tickets completed in the selected period.</p>
                </article>
                <article className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                  <h3 className="font-extrabold text-gray-900">Priority distribution</h3>
                  <div className="mt-4 space-y-3">
                    {(analytics?.priorities || []).map((item) => (
                      <div key={item._id} className="flex items-center justify-between gap-4 text-sm">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${priorityClass(item._id)}`}>{item._id}</span>
                        <span className="font-extrabold text-gray-800">{item.count}</span>
                      </div>
                    ))}
                    {!analytics?.priorities?.length && <p className="text-sm text-gray-500">No ticket data for this period.</p>}
                  </div>
                </article>
              </div>
            </div>
          </section>
        )}

        {activeTab === "faqs" && (
          <section className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.2fr)]">
            <form onSubmit={saveFaq} className="space-y-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-600">{editingFaqId ? "Edit help article" : "Create help article"}</p>
                  <h2 className="mt-1 text-xl font-extrabold text-gray-900">{editingFaqId ? "Update FAQ" : "Add a new FAQ"}</h2>
                </div>
                {editingFaqId && <button type="button" onClick={() => { setEditingFaqId(null); setFaqForm({ question: "", answer: "", category: "", isActive: true }); }} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Cancel FAQ edit"><X size={17} /></button>}
              </div>
              <label className="block text-sm font-semibold text-gray-700">Question
                <input required maxLength={240} value={faqForm.question} onChange={(event) => setFaqForm((current) => ({ ...current, question: event.target.value }))} placeholder="How can I track my order?" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
              </label>
              <label className="block text-sm font-semibold text-gray-700">Answer
                <textarea required maxLength={5000} rows={6} value={faqForm.answer} onChange={(event) => setFaqForm((current) => ({ ...current, answer: event.target.value }))} placeholder="Write a clear answer for customers…" className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3.5 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
              </label>
              <label className="block text-sm font-semibold text-gray-700">Category
                <input required maxLength={60} list="faq-categories" value={faqForm.category} onChange={(event) => setFaqForm((current) => ({ ...current, category: event.target.value }))} placeholder="Choose or enter a category" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
                <datalist id="faq-categories">{faqData.categories.map((category) => <option key={category} value={category} />)}</datalist>
                <span className="mt-1 block text-xs font-normal text-gray-500">Existing categories are suggested; a new name creates a category group.</span>
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <input type="checkbox" checked={faqForm.isActive} onChange={(event) => setFaqForm((current) => ({ ...current, isActive: event.target.checked }))} className="h-4 w-4 accent-orange-600" />
                Publish this FAQ to customers
              </label>
              {faqError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{faqError}</p>}
              {faqSuccess && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{faqSuccess}</p>}
              <button disabled={faqSaving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 font-bold text-white hover:bg-orange-700 disabled:opacity-60">
                {editingFaqId ? <Check size={17} /> : <Plus size={17} />}
                {faqSaving ? "Saving…" : editingFaqId ? "Save changes" : "Add FAQ"}
              </button>
            </form>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-gray-100 p-5">
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">Frequently asked questions</h2>
                  <p className="mt-1 text-sm text-gray-500">Organize answers by category and control customer visibility.</p>
                </div>
                <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-700">{faqData.faqs.length} articles · {faqData.categories.length} categories</span>
              </div>
              {faqError && <p role="alert" className="m-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{faqError}</p>}
              {faqLoading ? (
                <p role="status" className="p-8 text-center text-gray-500">Loading FAQs…</p>
              ) : faqData.faqs.length ? (
                <div className="divide-y divide-gray-100">
                  {faqData.faqs.map((faq) => (
                    <article key={faq._id} className="p-4 sm:p-5">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-700">{faq.category}</span>
                            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${faq.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>{faq.isActive ? "Published" : "Hidden"}</span>
                          </div>
                          <h3 className="mt-2 font-bold text-gray-900">{faq.question}</h3>
                          <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-600">{faq.answer}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button type="button" onClick={() => toggleFaq(faq)} aria-label={faq.isActive ? "Hide FAQ" : "Publish FAQ"} title={faq.isActive ? "Hide from customers" : "Publish"} className="rounded-lg p-2 text-gray-500 hover:bg-orange-50 hover:text-orange-700">{faq.isActive ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                          <button type="button" onClick={() => editFaq(faq)} aria-label="Edit FAQ" className="rounded-lg p-2 text-gray-500 hover:bg-orange-50 hover:text-orange-700"><Edit3 size={17} /></button>
                          <button type="button" onClick={() => removeFaq(faq)} aria-label="Delete FAQ" className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="p-10 text-center">
                  <MessageSquareText className="mx-auto text-gray-300" size={32} />
                  <p className="mt-3 font-semibold text-gray-700">No FAQs have been added</p>
                  <p className="mt-1 text-sm text-gray-500">Create the first article using the form.</p>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {ticketId && (
        <div className="fixed inset-0 z-[70] flex justify-end bg-gray-950/50" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeTicket(); }}>
          <section role="dialog" aria-modal="true" aria-label="Support ticket details" className="flex h-full w-full max-w-2xl flex-col bg-[#fffaf6] shadow-2xl">
            <header className="flex items-start justify-between gap-4 border-b border-gray-100 bg-white p-5 sm:p-6">
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-wider text-orange-700">{ticket?.ticketId || "SUPPORT TICKET"}</p>
                <h2 className="mt-1 truncate text-xl font-extrabold text-gray-900">{ticket?.subject || "Ticket conversation"}</h2>
                <p className="mt-1 truncate text-sm text-gray-500">{ticket?.userId?.name} · {ticket?.userId?.email}</p>
              </div>
              <button type="button" onClick={closeTicket} aria-label="Close ticket details" className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"><X size={19} /></button>
            </header>
            {detailLoading ? (
              <p role="status" className="p-8 text-center text-gray-500">Loading conversation…</p>
            ) : detailError && !ticket ? (
              <p role="alert" className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{detailError}</p>
            ) : ticket ? (
              <>
                <div className="grid grid-cols-2 gap-3 border-b border-gray-100 bg-white p-4 sm:grid-cols-5">
                  <label className="text-xs font-bold uppercase tracking-wide text-gray-500">Status
                    <select value={ticket.status} onChange={(event) => setTicketValue("status", event.target.value)} className={`mt-1 block w-full rounded-lg border-0 px-2 py-2 text-xs font-bold ring-1 ring-gray-200 ${statusClass(ticket.status)}`}>
                      {STATUSES.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </label>
                  <label className="text-xs font-bold uppercase tracking-wide text-gray-500">Priority
                    <select value={ticket.priority} onChange={(event) => setTicketValue("priority", event.target.value)} className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs font-bold text-gray-700">
                      {PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}
                    </select>
                  </label>
                  <div className="text-xs font-bold uppercase tracking-wide text-gray-500">Category<span className="mt-2 block text-sm font-semibold normal-case text-gray-800">{ticket.category}</span></div>
                  <div className="text-xs font-bold uppercase tracking-wide text-gray-500">Created<span className="mt-2 block text-xs font-semibold normal-case text-gray-800">{formatDate(ticket.createdAt)}</span></div>
                  <div className="col-span-2 text-xs font-bold uppercase tracking-wide text-gray-500 sm:col-span-1">Assigned to
                    {ticket.assignedTo ? (
                      <span className="mt-2 block truncate text-xs font-semibold normal-case text-gray-800">{ticket.assignedTo}</span>
                    ) : (
                      <span className="mt-2 block text-xs font-semibold normal-case text-gray-500">Unassigned</span>
                    )}
                    <button type="button" onClick={() => setTicketAssignee(ticket.assignedTo ? null : "me")} className="mt-1 text-xs font-bold normal-case text-orange-700 hover:underline">
                      {ticket.assignedTo ? "Unassign" : "Assign to me"}
                    </button>
                  </div>
                </div>
                {ticket.orderId && (
                  <div className="border-b border-gray-100 bg-orange-50 px-5 py-3 text-sm text-orange-900">
                    Related order <strong>#{String(ticket.orderId._id || ticket.orderId).slice(-8).toUpperCase()}</strong>
                    {ticket.orderId.orderStatus && <> · {ticket.orderId.orderStatus}</>}
                    {ticket.orderId.customer?.phone && <> · {ticket.orderId.customer.phone}</>}
                  </div>
                )}
                <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                  {ticketMessages.map((item) => (
                    <article key={item._id} className={`rounded-2xl border p-4 ${item.isInternal ? "border-amber-200 bg-amber-50" : item.senderRole === "admin" ? "border-sky-100 bg-sky-50/70" : "border-gray-100 bg-white shadow-sm"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-gray-800">{item.senderRole === "admin" ? "Support team" : item.senderName}</span>
                          {item.isInternal && <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-900"><LockKeyhole size={10} /> Internal</span>}
                        </div>
                        <time className="text-xs text-gray-500">{formatDate(item.createdAt)}</time>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">{item.message}</p>
                      {item.attachment?.data && <a href={item.attachment.data} target="_blank" rel="noreferrer" className="mt-3 inline-block overflow-hidden rounded-xl border border-gray-200 bg-white"><img src={item.attachment.data} alt={`Attachment: ${item.attachment.name}`} className="max-h-64 max-w-full object-contain" /><span className="block px-3 py-2 text-xs font-semibold text-gray-600">{item.attachment.name}</span></a>}
                    </article>
                  ))}
                </div>
                <form onSubmit={sendAdminMessage} className="space-y-3 border-t border-gray-200 bg-white p-4 sm:p-5">
                  {detailError && <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-sm text-red-700">{detailError}</p>}
                  <textarea required maxLength={5000} rows={3} value={reply} onChange={(event) => setReply(event.target.value)} placeholder={internalNote ? "Add an internal note only admins can see…" : "Write a reply to the customer…"} className="w-full resize-y rounded-xl border border-gray-200 px-3.5 py-3 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100" />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <SupportAttachmentInput file={replyAttachment} onChange={setReplyAttachment} />
                      <label className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800">
                        <input type="checkbox" checked={internalNote} onChange={(event) => setInternalNote(event.target.checked)} className="h-4 w-4 accent-amber-600" />
                        Internal note
                      </label>
                    </div>
                    <button disabled={sendingReply || !reply.trim() || ticket.status === "Closed"} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${internalNote ? "bg-amber-600 hover:bg-amber-700" : "bg-orange-600 hover:bg-orange-700"}`}>
                      {internalNote ? <LockKeyhole size={16} /> : <Send size={16} />}
                      {sendingReply ? "Sending…" : internalNote ? "Add note" : "Send reply"}
                    </button>
                  </div>
                  {ticket.status === "Closed" && <p className="text-xs text-gray-500">Reopen this ticket before adding a message.</p>}
                </form>
              </>
            ) : null}
          </section>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminHelpDesk;
