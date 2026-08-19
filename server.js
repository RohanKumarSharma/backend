import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser"; // ✅ Added

import connectDB from "./src/db/db.js";
import authRoutes from "./src/routes/authRoutes.js";
import productRoutes from "./src/routes/productRoutes.js";
import cartRoutes from "./src/routes/cartRoutes.js";
import wishlistRoutes from "./src/routes/wishlistRoutes.js";

import orderRoutes from "./src/routes/orderRoutes.js";
import paymentRoutes from "./src/routes/paymentRoutes.js";
import reviewRoutes from "./src/routes/reviewRoutes.js";
import imagekitRoutes from "./src/routes/imagekitRoutes.js";

dotenv.config();


connectDB();

const app = express();

// ─────────────────────────────────────────
// Middlewares
// ─────────────────────────────────────────
app.use(cors({
  // origin: process.env.CLIENT_URL || "http://localhost:5173", // ✅ Frontend URL
  origin:[
  "http://localhost:3000",
  "http://localhost:5173"
],
  credentials: true,  // ✅ Cookies allow
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // ✅ Added

// ─────────────────────────────────────────
// Routes
// ─────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/imagekit", imagekitRoutes);

// ─────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "Overlays E-Commerce API Server Active 🚀" });
});


// ─────────────────────────────────────────
// Global Error Handler ✅
// ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Global Error:", err.stack);
  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

// ─────────────────────────────────────────
// 404 Handler ✅
// ─────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));