import { randomBytes } from "node:crypto";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import SupportTicket from "../models/SupportTicket.js";
import TicketMessage from "../models/TicketMessage.js";

const ORDER_CATEGORIES = new Set([
  "Order Related Issue",
  "Delayed Delivery",
  "Missing Food Items",
  "Wrong Order Received",
  "Food Quality Issue",
  "Payment Related Issue",
  "Refund Request",
]);
const TICKET_STATUSES = [
  "Open",
  "In Progress",
  "Waiting for Customer",
  "Resolved",
  "Closed",
];
const TICKET_PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const TICKET_CATEGORIES = [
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

const parsePage = (value, fallback = 1) => {
  const page = Number.parseInt(value, 10);
  return Number.isInteger(page) && page > 0 ? page : fallback;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getAttachment = (file) => {
  if (!file) return null;

  const { buffer, mimetype, originalname, size } = file;
  const isJpeg =
    mimetype === "image/jpeg" &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  const isPng =
    mimetype === "image/png" &&
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );
  const isWebp =
    mimetype === "image/webp" &&
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  if (!isJpeg && !isPng && !isWebp) {
    const error = new Error("The attachment is not a valid JPG, PNG, or WebP image.");
    error.status = 400;
    throw error;
  }

  return {
    name: originalname
      .replace(/[\\/]/g, "_")
      .replace(/[\u0000-\u001f]/g, "")
      .slice(-120),
    mimeType: mimetype,
    size,
    data: `data:${mimetype};base64,${buffer.toString("base64")}`,
  };
};

const sendError = (res, error, message) => {
  console.error(message, error.message);
  return res.status(error.status || 500).json({
    success: false,
    message: error.status ? error.message : message,
  });
};

const generateTicketId = () => {
  const date = new Date();
  const datePart = [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("");
  return `FE-${datePart}-${randomBytes(3).toString("hex").toUpperCase()}`;
};

const validateMessage = (message) => {
  if (typeof message !== "string" || !message.trim()) {
    return "Message is required.";
  }
  if (message.trim().length > 5000) {
    return "Messages must be 5,000 characters or fewer.";
  }
  return null;
};

const saveMessage = async ({
  ticket,
  senderId = null,
  senderRole,
  senderName,
  message,
  isInternal = false,
  attachment = null,
}) =>
  TicketMessage.create({
    ticketId: ticket._id,
    senderId,
    senderRole,
    senderName,
    message: message.trim(),
    isInternal,
    attachment,
  });

const getTicketMessages = async (ticketId, includeInternal) => {
  const query = { ticketId };
  if (!includeInternal) query.isInternal = false;
  const messages = await TicketMessage.find(query)
    .select("+attachment.data")
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  return messages.reverse();
};

const buildDateRange = (query) => {
  const now = new Date();
  const preset = query.range || "7days";
  let start;
  let end = now;

  if (preset === "today") {
    start = new Date(now);
    start.setHours(0, 0, 0, 0);
  } else if (preset === "7days" || preset === "30days") {
    start = new Date(now);
    start.setDate(start.getDate() - (preset === "7days" ? 6 : 29));
    start.setHours(0, 0, 0, 0);
  } else if (preset === "thisMonth") {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (preset === "custom") {
    if (!query.startDate || !query.endDate) {
      return { error: "Choose both a start date and an end date." };
    }
    start = new Date(`${query.startDate}T00:00:00`);
    end = new Date(`${query.endDate}T23:59:59.999`);
    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start > end
    ) {
      return { error: "The analytics date range is invalid." };
    }
  } else {
    return { error: "Choose a supported analytics date range." };
  }

  return { start, end };
};

export const createTicket = async (req, res) => {
  try {
    const subject = typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const category = req.body.category;
    const description =
      typeof req.body.description === "string" ? req.body.description.trim() : "";
    const priority = req.body.priority || "Medium";
    const orderId = req.body.orderId || null;

    if (!subject || subject.length > 120) {
      return res.status(400).json({
        success: false,
        message: "Add a subject of 1 to 120 characters.",
      });
    }
    if (!TICKET_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid support category.",
      });
    }
    if (!description || description.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Describe the issue in 1 to 5,000 characters.",
      });
    }
    if (!TICKET_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid ticket priority.",
      });
    }
    if (ORDER_CATEGORIES.has(category) && !orderId) {
      return res.status(400).json({
        success: false,
        message: "Select an order for this category.",
      });
    }

    let order = null;
    if (orderId) {
      if (!mongoose.isValidObjectId(orderId)) {
        return res.status(400).json({
          success: false,
          message: "The selected order is invalid.",
        });
      }
      const ownerConditions = [{ userId: req.user._id }];
      if (req.user.phone) {
        ownerConditions.push({
          userId: null,
          "customer.phone": req.user.phone,
        });
      }
      order = await Order.findOne({
        _id: orderId,
        $or: ownerConditions,
      }).select("_id");
      if (!order) {
        return res.status(404).json({
          success: false,
          message: "The selected order was not found in your order history.",
        });
      }
    }

    const attachment = getAttachment(req.file);
    const ticket = new SupportTicket({
      ticketId: generateTicketId(),
      userId: req.user._id,
      subject,
      category,
      description,
      orderId: order?._id || null,
      priority,
      status: "Open",
      lastMessageAt: new Date(),
    });

    try {
      await ticket.save();
      await saveMessage({
        ticket,
        senderId: req.user._id,
        senderRole: "customer",
        senderName: req.user.name,
        message: description,
        attachment,
      });
    } catch (error) {
      if (ticket._id) {
        await SupportTicket.deleteOne({ _id: ticket._id });
        await TicketMessage.deleteMany({ ticketId: ticket._id });
      }
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Your support ticket has been created.",
      ticket: ticket.toObject(),
    });
  } catch (error) {
    return sendError(res, error, "Unable to create your support ticket.");
  }
};

export const getMyTickets = async (req, res) => {
  try {
    const page = parsePage(req.query.page);
    const limit = Math.min(parsePage(req.query.limit, 10), 50);
    const filter = { userId: req.user._id };
    if (TICKET_STATUSES.includes(req.query.status)) filter.status = req.query.status;

    const [tickets, total] = await Promise.all([
      SupportTicket.find(filter)
        .select("-description")
        .sort({ lastMessageAt: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      SupportTicket.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      tickets,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, error, "Unable to load your support tickets.");
  }
};

export const getMyTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    const ticket = await SupportTicket.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate("orderId", "orderStatus totalAmount createdAt");

    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }

    const messages = await getTicketMessages(ticket._id, false);
    return res.json({ success: true, ticket, messages });
  } catch (error) {
    return sendError(res, error, "Unable to load this support ticket.");
  }
};

export const addCustomerMessage = async (req, res) => {
  try {
    const validationError = validateMessage(req.body.message);
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    const ticket = await SupportTicket.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    if (ticket.status === "Closed") {
      return res.status(409).json({
        success: false,
        message: "Reopen this ticket before sending a message.",
      });
    }

    const attachment = getAttachment(req.file);
    await saveMessage({
      ticket,
      senderId: req.user._id,
      senderRole: "customer",
      senderName: req.user.name,
      message: req.body.message,
      attachment,
    });
    if (ticket.status === "Resolved") {
      ticket.status = "Open";
      ticket.resolvedAt = null;
    } else if (ticket.status === "Waiting for Customer") {
      ticket.status = "In Progress";
    }
    ticket.lastMessageAt = new Date();
    await ticket.save();
    return res.status(201).json({
      success: true,
      message: "Your reply has been added.",
      ticket,
    });
  } catch (error) {
    return sendError(res, error, "Unable to send your message.");
  }
};

export const closeMyTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    const ticket = await SupportTicket.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    if (ticket.status !== "Resolved") {
      return res.status(409).json({
        success: false,
        message: "Only resolved tickets can be closed.",
      });
    }
    ticket.status = "Closed";
    ticket.closedAt = new Date();
    await ticket.save();
    return res.json({ success: true, message: "Ticket closed.", ticket });
  } catch (error) {
    return sendError(res, error, "Unable to close this ticket.");
  }
};

export const reopenMyTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    const ticket = await SupportTicket.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    if (!["Resolved", "Closed"].includes(ticket.status)) {
      return res.status(409).json({
        success: false,
        message: "Only resolved or closed tickets can be reopened.",
      });
    }
    ticket.status = "Open";
    ticket.resolvedAt = null;
    ticket.closedAt = null;
    ticket.lastMessageAt = new Date();
    await ticket.save();
    return res.json({ success: true, message: "Ticket reopened.", ticket });
  } catch (error) {
    return sendError(res, error, "Unable to reopen this ticket.");
  }
};

export const getAdminTickets = async (req, res) => {
  try {
    const page = parsePage(req.query.page);
    const limit = Math.min(parsePage(req.query.limit, 10), 100);
    const filter = {};
    if (TICKET_STATUSES.includes(req.query.status)) filter.status = req.query.status;
    if (TICKET_PRIORITIES.includes(req.query.priority)) filter.priority = req.query.priority;
    if (TICKET_CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
    if (req.query.search && String(req.query.search).trim()) {
      const search = new RegExp(escapeRegex(String(req.query.search).trim().slice(0, 100)), "i");
      filter.$or = [
        { ticketId: search },
        { subject: search },
        { category: search },
      ];
    }
    if (req.query.startDate || req.query.endDate) {
      const dateFilter = {};
      if (req.query.startDate) {
        const start = new Date(`${req.query.startDate}T00:00:00`);
        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({ success: false, message: "Invalid start date." });
        }
        dateFilter.$gte = start;
      }
      if (req.query.endDate) {
        const end = new Date(`${req.query.endDate}T23:59:59.999`);
        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({ success: false, message: "Invalid end date." });
        }
        dateFilter.$lte = end;
      }
      filter.createdAt = dateFilter;
    }

    const sort = req.query.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
    const [tickets, total] = await Promise.all([
      SupportTicket.find(filter)
        .populate("userId", "name email phone")
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      SupportTicket.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      tickets,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, error, "Unable to load support tickets.");
  }
};

export const getAdminTicket = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    const ticket = await SupportTicket.findById(req.params.id)
      .populate("userId", "name email phone")
      .populate("orderId", "orderStatus totalAmount createdAt customer");
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    const messages = await getTicketMessages(ticket._id, true);
    return res.json({ success: true, ticket, messages });
  } catch (error) {
    return sendError(res, error, "Unable to load this support ticket.");
  }
};

export const addAdminMessage = async (req, res) => {
  try {
    const validationError = validateMessage(req.body.message);
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    if (ticket.status === "Closed") {
      return res.status(409).json({
        success: false,
        message: "Reopen this ticket before replying.",
      });
    }

    const isInternal = req.body.isInternal === true || req.body.isInternal === "true";
    const attachment = getAttachment(req.file);
    await saveMessage({
      ticket,
      senderRole: "admin",
      senderName: req.admin.email || "FoodieExpress Support",
      message: req.body.message,
      isInternal,
      attachment,
    });
    if (!isInternal) {
      ticket.status = "Waiting for Customer";
      ticket.resolvedAt = null;
    }
    ticket.lastMessageAt = new Date();
    await ticket.save();
    return res.status(201).json({
      success: true,
      message: isInternal ? "Internal note added." : "Reply sent to the customer.",
      ticket,
    });
  } catch (error) {
    return sendError(res, error, "Unable to send the support reply.");
  }
};

export const updateTicketStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    if (!TICKET_STATUSES.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: "Choose a valid ticket status." });
    }
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    const now = new Date();
    ticket.status = req.body.status;
    if (req.body.status === "Resolved") {
      ticket.resolvedAt = now;
    } else if (req.body.status === "Closed") {
      ticket.resolvedAt = ticket.resolvedAt || now;
    } else {
      ticket.resolvedAt = null;
    }
    ticket.closedAt = req.body.status === "Closed" ? now : null;
    ticket.lastMessageAt = now;
    await ticket.save();
    return res.json({ success: true, message: "Ticket status updated.", ticket });
  } catch (error) {
    return sendError(res, error, "Unable to update ticket status.");
  }
};

export const updateTicketPriority = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    if (!TICKET_PRIORITIES.includes(req.body.priority)) {
      return res.status(400).json({ success: false, message: "Choose a valid ticket priority." });
    }
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { priority: req.body.priority },
      { new: true, runValidators: true }
    );
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    return res.json({ success: true, message: "Ticket priority updated.", ticket });
  } catch (error) {
    return sendError(res, error, "Unable to update ticket priority.");
  }
};

export const updateTicketAssignee = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid ticket ID." });
    }
    if (req.body.assignedTo !== "me" && req.body.assignedTo !== null) {
      return res.status(400).json({
        success: false,
        message: "Assign the ticket to the signed-in admin or clear its assignment.",
      });
    }
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }
    ticket.assignedTo = req.body.assignedTo === "me" ? req.admin.email : null;
    await ticket.save();
    return res.json({ success: true, message: "Ticket assignment updated.", ticket });
  } catch (error) {
    return sendError(res, error, "Unable to update ticket assignment.");
  }
};

export const getSupportStats = async (req, res) => {
  try {
    const [total, open, inProgress, waiting, resolved, closed, urgent, active] =
      await Promise.all([
        SupportTicket.countDocuments(),
        SupportTicket.countDocuments({ status: "Open" }),
        SupportTicket.countDocuments({ status: "In Progress" }),
        SupportTicket.countDocuments({ status: "Waiting for Customer" }),
        SupportTicket.countDocuments({ status: "Resolved" }),
        SupportTicket.countDocuments({ status: "Closed" }),
        SupportTicket.countDocuments({ priority: "Urgent", status: { $nin: ["Resolved", "Closed"] } }),
        SupportTicket.countDocuments({ status: { $nin: ["Resolved", "Closed"] } }),
      ]);
    return res.json({
      success: true,
      stats: { total, open, inProgress, waiting, resolved, closed, urgent, active },
    });
  } catch (error) {
    return sendError(res, error, "Unable to load support statistics.");
  }
};

export const getSupportAnalytics = async (req, res) => {
  try {
    const range = buildDateRange(req.query);
    if (range.error) {
      return res.status(400).json({ success: false, message: range.error });
    }
    const { start, end } = range;
    const [created, resolved, categories, priorities, statuses, resolution] =
      await Promise.all([
        SupportTicket.aggregate([
          { $match: { createdAt: { $gte: start, $lte: end } } },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        SupportTicket.aggregate([
          {
            $match: {
              resolvedAt: { $gte: start, $lte: end },
              status: { $in: ["Resolved", "Closed"] },
            },
          },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m-%d", date: "$resolvedAt" } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),
        SupportTicket.aggregate([
          { $match: { createdAt: { $gte: start, $lte: end } } },
          { $group: { _id: "$category", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        SupportTicket.aggregate([
          { $match: { createdAt: { $gte: start, $lte: end } } },
          { $group: { _id: "$priority", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        SupportTicket.aggregate([
          { $match: { createdAt: { $gte: start, $lte: end } } },
          { $group: { _id: "$status", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
        SupportTicket.aggregate([
          {
            $match: {
              resolvedAt: { $gte: start, $lte: end },
              status: { $in: ["Resolved", "Closed"] },
            },
          },
          {
            $group: {
              _id: null,
              averageHours: {
                $avg: {
                  $divide: [{ $subtract: ["$resolvedAt", "$createdAt"] }, 3600000],
                },
              },
            },
          },
        ]),
      ]);

    return res.json({
      success: true,
      analytics: {
        created,
        resolved,
        categories,
        priorities,
        statuses,
        averageResolutionHours: resolution[0]?.averageHours || 0,
      },
    });
  } catch (error) {
    return sendError(res, error, "Unable to load support analytics.");
  }
};
