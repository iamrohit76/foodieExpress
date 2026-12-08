import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CircleHelp,
  Clock3,
  LifeBuoy,
  MessageCircle,
  Search,
  Send,
  TicketCheck,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SupportAttachmentInput from "../components/support/SupportAttachmentInput";
import { useAuth } from "../context/AuthContext";
import { SupportAuthError, supportRequest } from "../services/supportApi";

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
const ORDER_CATEGORIES = new Set(CATEGORIES.slice(0, 7));

const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "—";

const statusClass = (status) => {
  if (status === "Resolved" || status === "Closed") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }
  if (status === "Waiting for Customer") {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }
  return "bg-orange-50 text-orange-700 ring-orange-200";
};

const HelpSupport = () => {
  const navigate = useNavigate();
  const { customer, token, logout } = useAuth();
  const [faqSearch, setFaqSearch] = useState("");
  const [faqs, setFaqs] = useState([]);
  const [faqLoading, setFaqLoading] = useState(true);
  const [faqError, setFaqError] = useState("");
  const [tickets, setTickets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(Boolean(token));
  const [ticketError, setTicketError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [form, setForm] = useState({
    subject: "",
    category: CATEGORIES[0],
    orderId: "",
    priority: "Medium",
    description: "",
  });

  const requiresOrder = ORDER_CATEGORIES.has(form.category);
  const filteredFaqs = useMemo(() => {
    const search = faqSearch.trim().toLowerCase();
    if (!search) return faqs;
    return faqs.filter((faq) =>
      `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(search)
    );
  }, [faqSearch, faqs]);

  const loadTickets = useCallback(async () => {
    if (!token) return;
    try {
      const [ticketData, orderData] = await Promise.all([
        supportRequest("/support/my-tickets", { token }),
        supportRequest("/orders/my-orders", { token }),
      ]);
      setTickets(ticketData.tickets || []);
      setOrders(orderData.orders || []);
      setTicketError("");
    } catch (error) {
      if (error instanceof SupportAuthError) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setTicketError(error.message || "Unable to load your support history.");
    } finally {
      setTicketsLoading(false);
    }
  }, [logout, navigate, token]);

  useEffect(() => {
    let active = true;
    supportRequest("/faqs")
      .then((data) => {
        if (active) setFaqs(data.faqs || []);
      })
      .catch((error) => {
        if (active) setFaqError(error.message || "Unable to load FAQs.");
      })
      .finally(() => {
        if (active) setFaqLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");
    if (!token) {
      navigate("/login", { state: { from: "/help-support" } });
      return;
    }
    if (!form.subject.trim() || !form.description.trim()) {
      setFormError("Add a subject and describe how we can help.");
      return;
    }
    if (requiresOrder && !form.orderId) {
      setFormError("Select the order this issue is about.");
      return;
    }
    try {
      setSubmitting(true);
      const data = await supportRequest("/support/tickets", {
        token,
        method: "POST",
        body: form,
        attachment,
      });
      setForm({
        subject: "",
        category: CATEGORIES[0],
        orderId: "",
        priority: "Medium",
        description: "",
      });
      setAttachment(null);
      setSuccess(`Ticket ${data.ticket.ticketId} was created.`);
      await loadTickets();
    } catch (error) {
      if (error instanceof SupportAuthError) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setFormError(error.message || "Unable to create your support ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  const faqGroups = useMemo(
    () =>
      filteredFaqs.reduce((groups, faq) => {
        groups[faq.category] = [...(groups[faq.category] || []), faq];
        return groups;
      }, {}),
    [filteredFaqs]
  );

  return (
    <>
      <Navbar />
      <main className="bg-[#fffaf6]">
        <section className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-orange-500 to-rose-500 px-4 py-14 text-white sm:px-6 lg:py-20">
          <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl">
            <div className="flex items-center gap-3 text-orange-100">
              <LifeBuoy size={22} />
              <span className="text-sm font-bold uppercase tracking-[0.16em]">FoodieExpress support</span>
            </div>
            <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
              We&apos;re here to help.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-orange-50 sm:text-lg">
              Find a quick answer or start a conversation with our customer support team.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#faqs" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-orange-700 shadow-lg transition hover:-translate-y-0.5">
                <CircleHelp size={18} /> Browse FAQs
              </a>
              <a href="#new-ticket" className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-5 py-3 font-bold text-white transition hover:bg-white/20">
                <MessageCircle size={18} /> Contact support
              </a>
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.8fr)] lg:py-14">
          <section id="faqs" className="min-w-0">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Help centre</p>
                <h2 className="mt-1 text-2xl font-extrabold text-gray-900 sm:text-3xl">Frequently asked questions</h2>
              </div>
              <label className="relative block w-full sm:max-w-xs">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="search"
                  value={faqSearch}
                  onChange={(event) => setFaqSearch(event.target.value)}
                  placeholder="Search help articles"
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                />
              </label>
            </div>
            {faqLoading ? (
              <p role="status" className="mt-6 rounded-2xl border border-orange-100 bg-white p-6 text-sm text-gray-600">Loading help articles…</p>
            ) : faqError ? (
              <p role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{faqError}</p>
            ) : filteredFaqs.length ? (
              <div className="mt-6 space-y-7">
                {Object.entries(faqGroups).map(([category, items]) => (
                  <section key={category} aria-label={`${category} FAQs`}>
                    <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">{category}</h3>
                    <div className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                      {items.map((faq) => (
                        <details key={faq._id} className="group px-5 py-4">
                          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-gray-800 marker:content-none">
                            {faq.question}
                            <span className="text-xl font-normal text-orange-500 transition group-open:rotate-45">+</span>
                          </summary>
                          <p className="whitespace-pre-line pt-3 text-sm leading-6 text-gray-600">{faq.answer}</p>
                        </details>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-8 text-center">
                <CircleHelp className="mx-auto text-orange-400" size={30} />
                <p className="mt-3 font-semibold text-gray-800">No help articles match your search.</p>
                <p className="mt-1 text-sm text-gray-500">Try another phrase or send us a support ticket.</p>
              </div>
            )}
          </section>

          <aside className="space-y-7">
            <section id="new-ticket" className="scroll-mt-24 rounded-3xl border border-orange-100 bg-white p-5 shadow-[0_16px_50px_rgba(124,45,18,0.08)] sm:p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-700"><MessageCircle size={21} /></span>
                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">Contact support</h2>
                  <p className="mt-1 text-sm leading-5 text-gray-500">Create a ticket and our team will follow up here.</p>
                </div>
              </div>
              {!token ? (
                <div className="mt-6 rounded-2xl bg-orange-50 p-4 text-sm leading-6 text-orange-900">
                  Sign in to contact support and view your ticket history.
                  <Link to="/login" state={{ from: "/help-support" }} className="mt-3 inline-flex items-center gap-2 font-bold text-orange-700 hover:text-orange-900">
                    Sign in <ArrowRight size={16} />
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {customer?.name && <p className="text-xs text-gray-500">Signed in as <span className="font-semibold text-gray-700">{customer.name}</span></p>}
                  <label className="block text-sm font-semibold text-gray-700">
                    Subject
                    <input
                      required
                      maxLength={120}
                      value={form.subject}
                      onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
                      placeholder="Briefly describe your issue"
                      className="mt-1.5 w-full rounded-xl border border-gray-200 px-3.5 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    <label className="block text-sm font-semibold text-gray-700">
                      Category
                      <select
                        value={form.category}
                        onChange={(event) => setForm((current) => ({ ...current, category: event.target.value, orderId: "" }))}
                        className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                      >
                        {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                      </select>
                    </label>
                    <label className="block text-sm font-semibold text-gray-700">
                      Priority
                      <select
                        value={form.priority}
                        onChange={(event) => setForm((current) => ({ ...current, priority: event.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                      >
                        {["Low", "Medium", "High", "Urgent"].map((priority) => <option key={priority}>{priority}</option>)}
                      </select>
                    </label>
                  </div>
                  {requiresOrder && (
                    <label className="block text-sm font-semibold text-gray-700">
                      Related order
                      <select
                        required
                        value={form.orderId}
                        onChange={(event) => setForm((current) => ({ ...current, orderId: event.target.value }))}
                        className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                      >
                        <option value="">Select an order</option>
                        {orders.map((order) => (
                          <option key={order._id} value={order._id}>
                            #{order._id.slice(-8).toUpperCase()} · {order.orderStatus} · {formatDate(order.createdAt)}
                          </option>
                        ))}
                      </select>
                      {!orders.length && <span className="mt-1 block text-xs font-normal text-gray-500">No orders were found for this account.</span>}
                    </label>
                  )}
                  <label className="block text-sm font-semibold text-gray-700">
                    How can we help?
                    <textarea
                      required
                      maxLength={5000}
                      rows={5}
                      value={form.description}
                      onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                      placeholder="Include any details that will help us resolve this quickly."
                      className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3.5 py-3 font-normal outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    />
                  </label>
                  <SupportAttachmentInput file={attachment} onChange={setAttachment} />
                  {formError && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
                  {success && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
                  <button disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-4 py-3 font-bold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60">
                    <Send size={17} /> {submitting ? "Creating ticket…" : "Submit support ticket"}
                  </button>
                </form>
              )}
            </section>

            {token && (
              <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wider text-orange-600">Your requests</p>
                    <h2 className="mt-1 text-xl font-extrabold text-gray-900">Support tickets</h2>
                  </div>
                  <TicketCheck className="text-orange-500" size={24} />
                </div>
                {ticketError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{ticketError}</p>}
                {ticketsLoading ? (
                  <p role="status" className="mt-5 text-sm text-gray-500">Loading your tickets…</p>
                ) : tickets.length ? (
                  <div className="mt-4 space-y-3">
                    {tickets.map((ticket) => (
                      <Link
                        key={ticket._id}
                        to={`/support/tickets/${ticket._id}`}
                        className="block rounded-2xl border border-gray-100 p-4 transition hover:border-orange-200 hover:bg-orange-50/50"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold tracking-wide text-orange-700">{ticket.ticketId}</span>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${statusClass(ticket.status)}`}>{ticket.status}</span>
                        </div>
                        <h3 className="mt-2 font-bold text-gray-900">{ticket.subject}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-gray-500">{ticket.category}</p>
                        <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400"><Clock3 size={14} /> Updated {formatDate(ticket.lastMessageAt)}</div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl bg-gray-50 px-4 py-5 text-center">
                    <TicketCheck className="mx-auto text-gray-300" size={27} />
                    <p className="mt-2 text-sm font-semibold text-gray-700">No tickets yet</p>
                    <p className="mt-1 text-xs text-gray-500">Your conversations will appear here.</p>
                  </div>
                )}
              </section>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default HelpSupport;
