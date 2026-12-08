import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import FAQ from "../models/FAQ.js";
import SupportTicket from "../models/SupportTicket.js";
import TicketMessage from "../models/TicketMessage.js";
import {
  createTicket,
  getMyTicket,
  reopenMyTicket,
  updateTicketAssignee,
} from "../controllers/supportController.js";
import { getPublicFAQs } from "../controllers/faqController.js";

const createResponse = () => ({
  statusCode: null,
  payload: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.payload = payload;
    return this;
  },
});

test("refuses a related order that does not belong to the customer", async () => {
  const originalFindOne = Order.findOne;
  let orderFilter;
  Order.findOne = (filter) => {
    orderFilter = filter;
    return { select: async () => null };
  };
  const userId = new mongoose.Types.ObjectId();
  const response = createResponse();

  try {
    await createTicket(
      {
        user: { _id: userId, phone: "9876543210", name: "Customer" },
        body: {
          subject: "Missing item",
          category: "Missing Food Items",
          description: "An item was missing from my delivery.",
          orderId: new mongoose.Types.ObjectId().toString(),
        },
      },
      response
    );
  } finally {
    Order.findOne = originalFindOne;
  }

  assert.equal(response.statusCode, 404);
  assert.deepEqual(orderFilter.$or[0], { userId });
  assert.equal(orderFilter.$or[1]["customer.phone"], "9876543210");
});

test("customer ticket lookup is scoped to the authenticated owner", async () => {
  const originalFindOne = SupportTicket.findOne;
  const userId = new mongoose.Types.ObjectId();
  let ticketFilter;
  SupportTicket.findOne = (filter) => {
    ticketFilter = filter;
    return { populate: async () => null };
  };
  const response = createResponse();

  try {
    await getMyTicket(
      {
        params: { id: new mongoose.Types.ObjectId().toString() },
        user: { _id: userId },
      },
      response
    );
  } finally {
    SupportTicket.findOne = originalFindOne;
  }

  assert.equal(response.statusCode, 404);
  assert.equal(ticketFilter.userId, userId);
});

test("customer conversation queries exclude private admin notes", async () => {
  const originalFindOne = SupportTicket.findOne;
  const originalMessageFind = TicketMessage.find;
  const ticketId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  let messageFilter;
  SupportTicket.findOne = (filter) => {
    assert.equal(filter.userId, userId);
    return { populate: async () => ({ _id: ticketId }) };
  };
  const messageQuery = {
    select() {
      return this;
    },
    sort() {
      return this;
    },
    limit() {
      return this;
    },
    lean: async () => [],
  };
  TicketMessage.find = (filter) => {
    messageFilter = filter;
    return messageQuery;
  };
  const response = createResponse();

  try {
    await getMyTicket(
      { params: { id: ticketId.toString() }, user: { _id: userId } },
      response
    );
  } finally {
    SupportTicket.findOne = originalFindOne;
    TicketMessage.find = originalMessageFind;
  }

  assert.equal(response.statusCode, null);
  assert.deepEqual(messageFilter, { ticketId, isInternal: false });
  assert.deepEqual(response.payload.messages, []);
});

test("customer cannot reopen a ticket before it is resolved", async () => {
  const originalFindOne = SupportTicket.findOne;
  let saveCalled = false;
  SupportTicket.findOne = async () => ({
    status: "In Progress",
    async save() {
      saveCalled = true;
    },
  });
  const response = createResponse();

  try {
    await reopenMyTicket(
      {
        params: { id: new mongoose.Types.ObjectId().toString() },
        user: { _id: new mongoose.Types.ObjectId() },
      },
      response
    );
  } finally {
    SupportTicket.findOne = originalFindOne;
  }

  assert.equal(response.statusCode, 409);
  assert.equal(saveCalled, false);
});

test("admin can assign a ticket to themselves", async () => {
  const originalFindById = SupportTicket.findById;
  const ticket = {
    assignedTo: null,
    async save() {
      return this;
    },
  };
  SupportTicket.findById = async () => ticket;
  const response = createResponse();

  try {
    await updateTicketAssignee(
      {
        params: { id: new mongoose.Types.ObjectId().toString() },
        body: { assignedTo: "me" },
        admin: { email: "admin@example.com" },
      },
      response
    );
  } finally {
    SupportTicket.findById = originalFindById;
  }

  assert.equal(response.statusCode, null);
  assert.equal(ticket.assignedTo, "admin@example.com");
});

test("public FAQ queries exclude unpublished articles", async () => {
  const originalFind = FAQ.find;
  let queryFilter;
  const query = {
    select() {
      return this;
    },
    sort() {
      return this;
    },
    lean: async () => [],
  };
  FAQ.find = (filter) => {
    queryFilter = filter;
    return query;
  };
  const response = createResponse();

  try {
    await getPublicFAQs({ query: {} }, response);
  } finally {
    FAQ.find = originalFind;
  }

  assert.equal(response.statusCode, null);
  assert.deepEqual(queryFilter, { isActive: true });
});
