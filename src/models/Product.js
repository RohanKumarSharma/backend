import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["men", "women", "unisex"],
    },
    subCategory: {
      type: String,
      required: true,
      enum: ["tshirts","oversized-tshirts","jackets", "hoodies", "bottomwear"],
    },
    price: { type: Number, required: true },           // Selling price
    originalPrice: { type: Number, required: true },   // MRP
    discount: { type: Number, default: 0 },            // ✅ Number (30 = 30%)
    images: [{ type: String }],                        // ✅ Fixed
    sizes: [{ type: String }],                         // ["S", "M", "L", "XL"]
    colors: [{ type: String }],                        // ✅ Added ["black", "white"]
    description: { type: String, required: true },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,                                  // ✅ Required hona chahiye
    },
    stockCount: { type: Number, default: 50 },
    isActive: { type: Boolean, default: true },        // ✅ Soft delete
    ratings: { type: Number, default: 0 },             // ✅ Reviews ke liye
    numReviews: { type: Number, default: 0 },          // ✅ Reviews ke liye
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);
export default Product;