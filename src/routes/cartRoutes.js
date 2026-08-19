import express from "express";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Sab routes protected hain — Login hona zaruri
router.get("/", protect, getCart);
router.post("/add", protect, addToCart);
router.put("/item/:itemId", protect, updateCartItem);
router.delete("/item/:itemId", protect, removeFromCart);
router.delete("/clear", protect, clearCart);

export default router;