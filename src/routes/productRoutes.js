import express from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,        // ✅ Added
  deleteProduct,
  getSellerProducts,    // ✅ Added
  seedProducts,
} from "../controllers/productController.js";
import { protect, isSeller } from "../middleware/authMiddleware.js";

const router = express.Router();

// ─────────────────────────────────────────
// 🔓 Public Routes
// ─────────────────────────────────────────
router.get("/", getAllProducts);
router.get("/:id", getProductById);   // ✅ /:id last mein rakho

// ─────────────────────────────────────────
// 🔒 Seller Protected Routes
// ─────────────────────────────────────────
router.post("/", protect, isSeller, createProduct);
router.get("/seller/my-products", protect, isSeller, getSellerProducts);  // ✅ Added
router.put("/:id", protect, isSeller, updateProduct);                     // ✅ Added
router.delete("/:id", protect, isSeller, deleteProduct);

// ─────────────────────────────────────────
// 🌱 Seed Route (Only Development)
// ─────────────────────────────────────────
router.post("/seed", protect, isSeller, seedProducts);  // ✅ POST + Protected

export default router;