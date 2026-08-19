import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// ✅ Helper: Total price calculate karo
const calculateTotal = (items) => {
  return items.reduce((total, item) => {
    return total + item.product.price * item.quantity;
  }, 0);
};

// ─────────────────────────────────────────
// Cart dekho
// ─────────────────────────────────────────
export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name price images");

    if (!cart) {
      return res.status(200).json({ success: true, cart: { items: [], totalPrice: 0 } });
    }

    res.status(200).json({ success: true, cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Cart mein item add karo
// ─────────────────────────────────────────
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1, size, color } = req.body;

    if (!productId || !size) {
      return res.status(400).json({ message: "Product and size required" });
    }

    // Product exist karta hai?
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Stock check
    if (product.stockCount < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    let cart = await Cart.findOne({ user: req.user._id });

    // Cart nahi hai toh banao
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // ✅ Same product + size already hai cart mein?
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId && item.size === size
    );

    if (existingItem) {
      existingItem.quantity += quantity; // ✅ Quantity badhao
    } else {
      cart.items.push({ product: productId, quantity, size, color });
    }

    // Total update karo
    await cart.populate("items.product", "price");
    cart.totalPrice = calculateTotal(cart.items);

    await cart.save();

    // Fresh cart return karo with product details
    const updatedCart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name price images");

    res.status(200).json({ success: true, message: "Added to cart", cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Cart item ki quantity update karo
// ─────────────────────────────────────────
export const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.id(itemId);
    if (!item) return res.status(404).json({ message: "Item not found in cart" });

    item.quantity = quantity;

    await cart.populate("items.product", "price");
    cart.totalPrice = calculateTotal(cart.items);
    await cart.save();

    const updatedCart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name price images");

    res.status(200).json({ success: true, cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Cart se item remove karo
// ─────────────────────────────────────────
export const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter((item) => item._id.toString() !== itemId);

    await cart.populate("items.product", "price");
    cart.totalPrice = cart.items.length > 0 ? calculateTotal(cart.items) : 0;
    await cart.save();

    const updatedCart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name price images");

    res.status(200).json({ success: true, message: "Item removed", cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─────────────────────────────────────────
// Cart clear karo
// ─────────────────────────────────────────
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.status(200).json({ success: true, message: "Cart cleared" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};