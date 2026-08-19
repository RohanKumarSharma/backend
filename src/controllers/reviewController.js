import Review from "../models/Review.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

// =====================================================
// Create Review
// =====================================================

export const createReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;

    if (!productId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "Product, rating and comment are required",
      });
    }

    // Rating validation
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Product check
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check user has purchased this product
    const order = await Order.findOne({
      user: req.user._id,
      "orderItems.product": productId,
      orderStatus: "Delivered",
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message: "You can review only products you have purchased and received",
      });
    }

    // Check existing review
    const existingReview = await Review.findOne({
      product: productId,
      user: req.user._id,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this product",
      });
    }

    // Create review
    const review = await Review.create({
      product: productId,
      user: req.user._id,
      rating: Number(rating),
      comment: comment.trim(),
    });

    // Recalculate product rating
    const reviews = await Review.find({
      product: productId,
    });

    const totalRating = reviews.reduce(
      (total, review) => total + review.rating,
      0
    );

    const averageRating =
      totalRating / reviews.length;

    product.ratings = Number(averageRating.toFixed(1));
    product.numReviews = reviews.length;

    await product.save();

    res.status(201).json({
      success: true,
      message: "Review added successfully",
      review,
      ratings: product.ratings,
      numReviews: product.numReviews,
    });
  } catch (error) {
    console.error("CREATE REVIEW ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Get Product Reviews
// =====================================================

export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    const reviews = await Review.find({
      product: productId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("GET REVIEWS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};