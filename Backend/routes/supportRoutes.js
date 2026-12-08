import express from "express";
import {
  addCustomerMessage,
  closeMyTicket,
  createTicket,
  getMyTicket,
  getMyTickets,
  reopenMyTicket,
} from "../controllers/supportController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import supportAttachment from "../middleware/supportAttachment.js";

const router = express.Router();

router.use(authMiddleware, (req, res, next) => {
  if (req.user.role !== "customer") {
    return res.status(403).json({
      success: false,
      message: "Customer access is required for support tickets.",
    });
  }
  return next();
});
router.get("/my-tickets", getMyTickets);
router.post("/tickets", supportAttachment, createTicket);
router.get("/tickets/:id", getMyTicket);
router.post("/tickets/:id/messages", supportAttachment, addCustomerMessage);
router.patch("/tickets/:id/close", closeMyTicket);
router.patch("/tickets/:id/reopen", reopenMyTicket);

export default router;
