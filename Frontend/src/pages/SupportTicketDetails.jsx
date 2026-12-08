import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CornerUpLeft,
  LockKeyhole,
  Send,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import SupportAttachmentInput from "../components/support/SupportAttachmentInput";
import { useAuth } from "../context/AuthContext";
import { SupportAuthError, supportRequest } from "../services/supportApi";

const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "";

const SupportTicketDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, logout } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);

  const loadTicket = useCallback(async () => {
    if (!token) return;
    try {
      const data = await supportRequest(`/support/tickets/${id}`, { token });
      setTicket(data.ticket);
      setMessages(data.messages || []);
      setError("");
    } catch (requestError) {
      if (requestError instanceof SupportAuthError) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(requestError.message || "Unable to load this ticket.");
    } finally {
      setLoading(false);
    }
  }, [id, logout, navigate, token]);

  useEffect(() => {
    loadTicket();
  }, [loadTicket]);

  const handleSend = async (event) => {
    event.preventDefault();
    if (!message.trim()) {
      setError("Write a message before sending.");
      return;
    }
    setSending(true);
    setError("");
    setNotice("");
    try {
      await supportRequest(`/support/tickets/${id}/messages`, {
        token,
        method: "POST",
        body: { message },
        attachment,
      });
      setMessage("");
      setAttachment(null);
      setNotice("Your message has been sent.");
      await loadTicket();
    } catch (requestError) {
      if (requestError instanceof SupportAuthError) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(requestError.message || "Unable to send your message.");
    } finally {
      setSending(false);
    }
  };

  const updateTicket = async (action) => {
    setUpdating(true);
    setError("");
    setNotice("");
    try {
      const data = await supportRequest(`/support/tickets/${id}/${action}`, {
        token,
        method: "PATCH",
      });
      setTicket(data.ticket);
      setNotice(data.message);
      await loadTicket();
    } catch (requestError) {
      if (requestError instanceof SupportAuthError) {
        logout();
        navigate("/login", { replace: true });
        return;
      }
      setError(requestError.message || "Unable to update this ticket.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="bg-[#fffaf6] px-4 py-8 sm:px-6 lg:py-12">
        <div className="mx-auto max-w-4xl">
          <Link to="/help-support" className="inline-flex items-center gap-2 text-sm font-bold text-orange-700 hover:text-orange-900">
            <ArrowLeft size={17} /> Help &amp; Support
          </Link>
          {!token ? (
            <section className="mt-7 rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-sm">
              <LockKeyhole className="mx-auto text-orange-500" size={32} />
              <h1 className="mt-4 text-2xl font-extrabold text-gray-900">Sign in to view your ticket</h1>
              <Link to="/login" state={{ from: `/support/tickets/${id}` }} className="mt-5 inline-flex rounded-xl bg-orange-600 px-5 py-3 font-bold text-white">Sign in</Link>
            </section>
          ) : loading ? (
            <p role="status" className="mt-7 rounded-2xl border border-gray-100 bg-white p-6 text-gray-600">Loading conversation…</p>
          ) : error && !ticket ? (
            <p role="alert" className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">{error}</p>
          ) : ticket ? (
            <>
              <section className="mt-6 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
                <div className="bg-gradient-to-r from-orange-600 to-rose-500 p-6 text-white sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold tracking-wider text-orange-100">{ticket.ticketId} · {ticket.category}</p>
                      <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">{ticket.subject}</h1>
                      <p className="mt-2 text-sm text-orange-50">Created {formatDate(ticket.createdAt)}</p>
                    </div>
                    <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold ring-1 ring-inset ring-white/30">{ticket.status}</span>
                  </div>
                  {ticket.orderId && (
                    <p className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm">
                      Related order <strong>#{String(ticket.orderId._id || ticket.orderId).slice(-8).toUpperCase()}</strong>
                      {ticket.orderId.orderStatus && <span>· {ticket.orderId.orderStatus}</span>}
                    </p>
                  )}
                </div>
                <div className="divide-y divide-gray-100 bg-[#fffdfb] p-4 sm:p-6">
                  {messages.map((item) => {
                    const isSupport = item.senderRole === "admin";
                    return (
                      <article key={item._id} className={`flex py-5 ${isSupport ? "justify-start" : "justify-end"}`}>
                        <div className={`max-w-[90%] rounded-2xl p-4 sm:max-w-[80%] ${isSupport ? "rounded-tl-sm border border-gray-100 bg-white shadow-sm" : "rounded-tr-sm bg-orange-100 text-orange-950"}`}>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <span className="text-sm font-extrabold">{isSupport ? "FoodieExpress Support" : "You"}</span>
                            <span className="text-xs text-gray-500">{formatDate(item.createdAt)}</span>
                          </div>
                          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">{item.message}</p>
                          {item.attachment?.data && (
                            <a
                              href={item.attachment.data}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-3 block overflow-hidden rounded-xl border border-black/10"
                            >
                              <img src={item.attachment.data} alt={`Attachment: ${item.attachment.name}`} className="max-h-72 w-full object-contain" />
                              <span className="block bg-white/80 px-3 py-2 text-xs font-semibold text-gray-700">{item.attachment.name}</span>
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
                {ticket.status === "Closed" ? (
                  <div className="border-t border-gray-100 p-5 text-center sm:p-6">
                    <p className="text-sm text-gray-600">This ticket is closed. Reopen it if you still need help.</p>
                    <button disabled={updating} onClick={() => updateTicket("reopen")} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                      <CornerUpLeft size={16} /> {updating ? "Updating…" : "Reopen ticket"}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSend} className="border-t border-gray-100 bg-white p-4 sm:p-6">
                    {ticket.status === "Resolved" && (
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                        <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} /> This ticket is marked resolved. A reply will reopen it.</span>
                        <button type="button" disabled={updating} onClick={() => updateTicket("reopen")} className="font-bold underline">Reopen</button>
                      </div>
                    )}
                    <label className="block text-sm font-bold text-gray-800" htmlFor="support-reply">Reply to support</label>
                    <textarea
                      id="support-reply"
                      rows={4}
                      maxLength={5000}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Add any details that might help us."
                      className="mt-2 w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                    />
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                      <SupportAttachmentInput file={attachment} onChange={setAttachment} />
                      <button disabled={sending || !message.trim()} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-3 font-bold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-50">
                        <Send size={17} /> {sending ? "Sending…" : "Send reply"}
                      </button>
                    </div>
                  </form>
                )}
              </section>
              {ticket.status === "Resolved" && (
                <button disabled={updating} onClick={() => updateTicket("close")} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-700 hover:border-orange-200 hover:text-orange-700 disabled:opacity-60">
                  <CheckCircle2 size={16} /> Close resolved ticket
                </button>
              )}
              {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
            </>
          ) : (
            <p role="alert" className="mt-7 rounded-2xl border border-gray-100 bg-white p-6 text-gray-600">This ticket could not be found.</p>
          )}
          {ticket && (
            <p className="mt-5 flex items-center gap-2 text-xs text-gray-500"><Clock3 size={14} /> Last updated {formatDate(ticket.lastMessageAt)}</p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default SupportTicketDetails;
