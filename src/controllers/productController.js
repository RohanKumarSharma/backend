import Product from "../models/Product.js";

// ─────────────────────────────────────────
// Public: Get All Products
// ─────────────────────────────────────────
export const getAllProducts = async (req, res) => {
  try {
    const { category, subCategory, minPrice, maxPrice, search, sort } = req.query;

    let filter = { isActive: true }; // ✅ Sirf active products

    if (category) filter.category = category.toLowerCase();
    if (subCategory) filter.subCategory = subCategory.toLowerCase();

    // ✅ Price filter
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // ✅ Search filter
    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    // const products = await Product.find(filter)
    //   .populate("sellerId", "name email")
    //   .sort({ createdAt: -1 });

    let sortOption = { createdAt: -1 };

if (sort === "low") {
  sortOption = { price: 1 };
}

if (sort === "high") {
  sortOption = { price: -1 };
}

const products = await Product.find(filter)
  .populate("sellerId", "name email")
  .sort(sortOption);
  

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Public: Get Single Product
// ─────────────────────────────────────────
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("sellerId", "name email");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Seller: Create Product
// ─────────────────────────────────────────
export const createProduct = async (req, res) => {
  try {
    const {
      name, category, subCategory,
      price, originalPrice,
      images, sizes, colors,
      description, stockCount,
    } = req.body;

    if (!name || !category || !subCategory || !price || !description) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    // ✅ Discount auto calculate
    const calcOriginalPrice = originalPrice || Math.round(price * 1.4);
    const calcDiscount = Math.round(((calcOriginalPrice - price) / calcOriginalPrice) * 100);

    const product = new Product({
      name,
      category,
      subCategory,
      price,
      originalPrice: calcOriginalPrice,
      discount: calcDiscount,          // ✅ Number (30 = 30%)
      images: images || [],
      sizes: sizes || [],
      colors: colors || [],
      description,
      stockCount: stockCount || 50,
      sellerId: req.user._id,          // ✅ Always set from JWT
    });

    const createdProduct = await product.save();

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product: createdProduct,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Seller: Update Product
// ─────────────────────────────────────────
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // ✅ Ownership check
    if (product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this product" });
    }

    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, product: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Seller: Delete Product
// ─────────────────────────────────────────
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // ✅ Ownership check — Sirf apna product delete kar sakta hai
    if (product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this product" });
    }

    await product.deleteOne();

    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Seller: My Products
// ─────────────────────────────────────────
export const getSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ sellerId: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Seed Products (Only Development)
// ─────────────────────────────────────────
export const seedProducts = async (req, res) => {
  try {
    await Product.deleteMany({});

    const sampleProducts = [
      {
        name: "OVERSIZED ACID WASH HEAVYWEIGHT TEE",
        category: "men",
        subCategory: "tshirts",
        price: 1499,
        originalPrice: 2499,
        discount: 40,                  // ✅ Number
        ratings: 4.9,                  // ✅ Fixed field name
        numReviews: 128,               // ✅ Fixed field name
        images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800"],
        sizes: ["S", "M", "L", "XL"],
        colors: ["white", "black"],
        description: "280 GSM 100% French Terry Cotton.",
        sellerId: req.user._id,        // ✅ Seller se link
        stockCount: 50,
      },
      {
        name: "URBAN CYBERPUNK GRAPHIC HOODIE",
        category: "men",
        subCategory: "hoodies",
        price: 2799,
        originalPrice: 3999,
        discount: 30,                  // ✅ Number
        ratings: 4.8,                  // ✅ Fixed field name
        numReviews: 0,
        images: ["https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800"],
        sizes: ["M", "L", "XL"],
        colors: ["black"],
        description: "400 GSM Fleece Lined Luxury Hoodie.",
        sellerId: req.user._id,        // ✅ Seller se link
        stockCount: 30,
      },
    ];

    const created = await Product.insertMany(sampleProducts);

    res.status(201).json({
      success: true,
      message: "Database seeded successfully! 🚀",
      count: created.length,
      products: created,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};