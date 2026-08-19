import express from "express";

import {
  createReview,
  getProductReviews,
} from "../controllers/reviewController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add review
router.post("/", protect, createReview);

// Get product reviews
router.get("/:productId", getProductReviews);

export default router;