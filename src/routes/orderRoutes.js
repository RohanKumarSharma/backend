import express from "express";

import {
  placeOrder,
  getMyOrders,
  createOnlineOrder,
  getOrderById,
  cancelOrder,
  getSellerOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";

import { protect, isSeller } from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// Normal COD order
// ==========================================
router.post("/", protect, placeOrder);

// ==========================================
// Online Razorpay order
// ==========================================
router.post("/online", protect, createOnlineOrder);

// ==========================================
// My orders
// ==========================================
router.get("/my-orders", protect, getMyOrders);


// ==========================================
// Seller Orders
// ==========================================

router.get("/seller/orders", protect, isSeller, getSellerOrders);

// ==========================================
// Seller Update Order Status
// ==========================================

router.put("/seller/orders/:id/status", protect, isSeller, updateOrderStatus);

// ==========================================
// Single order
// ==========================================
router.get("/:id", protect, getOrderById);

// ==========================================
// Cancel order
// ==========================================
router.put("/:id/cancel", protect, cancelOrder);


export default router;
