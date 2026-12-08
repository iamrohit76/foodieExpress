import mongoose from "mongoose";
import FAQ from "../models/FAQ.js";

const DEFAULT_CATEGORIES = [
  "Orders",
  "Payments",
  "Delivery",
  "Refunds",
  "Account",
  "Food & Restaurants",
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sendError = (res, error, message) => {
  console.error(message, error.message);
  return res.status(error.status || 500).json({
    success: false,
    message: error.status ? error.message : message,
  });
};

const validateFaq = (body) => {
  const question = typeof body.question === "string" ? body.question.trim() : "";
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  if (!question || question.length > 240) return "Question must be 1 to 240 characters.";
  if (!answer || answer.length > 5000) return "Answer must be 1 to 5,000 characters.";
  if (!category || category.length > 60) return "Category must be 1 to 60 characters.";
  return null;
};

export const getPublicFAQs = async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) filter.category = String(req.query.category).slice(0, 60);
    if (req.query.search && String(req.query.search).trim()) {
      const search = new RegExp(
        escapeRegex(String(req.query.search).trim().slice(0, 100)),
        "i"
      );
      filter.$or = [{ question: search }, { answer: search }, { category: search }];
    }
    const faqs = await FAQ.find(filter)
      .select("question answer category")
      .sort({ category: 1, question: 1 })
      .lean();
    const categories = [...new Set(faqs.map((faq) => faq.category))];
    return res.json({ success: true, faqs, categories });
  } catch (error) {
    return sendError(res, error, "Unable to load frequently asked questions.");
  }
};

export const getAdminFAQs = async (req, res) => {
  try {
    const [faqs, savedCategories] = await Promise.all([
      FAQ.find().sort({ category: 1, question: 1 }).lean(),
      FAQ.distinct("category"),
    ]);
    const categories = [...new Set([...DEFAULT_CATEGORIES, ...savedCategories])].sort();
    return res.json({ success: true, faqs, categories });
  } catch (error) {
    return sendError(res, error, "Unable to load FAQ management data.");
  }
};

export const createFAQ = async (req, res) => {
  try {
    const validationError = validateFaq(req.body);
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }
    const faq = await FAQ.create({
      question: req.body.question.trim(),
      answer: req.body.answer.trim(),
      category: req.body.category.trim(),
      isActive: req.body.isActive !== false && req.body.isActive !== "false",
    });
    return res.status(201).json({ success: true, message: "FAQ created.", faq });
  } catch (error) {
    return sendError(res, error, "Unable to create this FAQ.");
  }
};

export const updateFAQ = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid FAQ ID." });
    }
    const validationError = validateFaq(req.body);
    if (validationError) {
      return res.status(400).json({ success: false, message: validationError });
    }
    const faq = await FAQ.findByIdAndUpdate(
      req.params.id,
      {
        question: req.body.question.trim(),
        answer: req.body.answer.trim(),
        category: req.body.category.trim(),
        isActive: req.body.isActive !== false && req.body.isActive !== "false",
      },
      { new: true, runValidators: true }
    );
    if (!faq) return res.status(404).json({ success: false, message: "FAQ not found." });
    return res.json({ success: true, message: "FAQ updated.", faq });
  } catch (error) {
    return sendError(res, error, "Unable to update this FAQ.");
  }
};

export const deleteFAQ = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid FAQ ID." });
    }
    const faq = await FAQ.findByIdAndDelete(req.params.id);
    if (!faq) return res.status(404).json({ success: false, message: "FAQ not found." });
    return res.json({ success: true, message: "FAQ removed." });
  } catch (error) {
    return sendError(res, error, "Unable to remove this FAQ.");
  }
};
