import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import razorpay from "../config/razorpay.js";

//____________________________________________
// Create Online Order
//____________________________________________

export const createOnlineOrder = async (req, res) => {
  try {
    const { fullName, phone, address, city, state, pincode } = req.body;

    // User ka cart
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // MongoDB Order create
    const order = await Order.create({
      user: req.user._id,

      orderItems: cart.items.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: item.product.price,
      })),

      shippingAddress: {
        fullName,
        phone,
        address,
        city,
        state,
        pincode,
      },

      paymentMethod: "ONLINE",

      totalPrice: cart.totalPrice,
    });

    // Razorpay order create
    const razorpayOrder = await razorpay.orders.create({
      amount: cart.totalPrice * 100,
      currency: "INR",
      receipt: order._id.toString(),
    });

    // Razorpay order ID MongoDB me save
    order.razorpayOrderId = razorpayOrder.id;

    await order.save();

    return res.status(201).json({
      success: true,
      order,
      razorpayOrder,
    });
  } catch (error) {
    console.log("ONLINE ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ____________________________________________
// Place Order
// ____________________________________________
export const placeOrder = async (req, res) => {
  try {
    const { fullName, phone, address, city, state, pincode, paymentMethod } =
      req.body;

    // User ka cart nikalo
    const cart = await Cart.findOne({ user: req.user._id }).populate(
      "items.product",
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Cart is empty",
      });
    }

    // Order create karo
    const order = await Order.create({
      user: req.user._id,

      orderItems: cart.items.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        price: item.product.price,
      })),

      shippingAddress: {
        fullName,
        phone,
        address,
        city,
        state,
        pincode,
      },

      paymentMethod,

      totalPrice: cart.totalPrice,
    });

    // Order hone ke baad cart empty
    cart.items = [];
    cart.totalPrice = 0;

    await cart.save();

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// _____________________________________________
//   Get My Order
// _____________________________________________
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    })
      .populate("orderItems.product")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// =====================================================
// Get Single Order
// =====================================================

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      user: req.user._id,
    }).populate("orderItems.product");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.log("GET ORDER ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Cancel Order
// =====================================================

export const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Delivered ya already cancelled order cancel nahi kar sakte
    if (
      order.orderStatus === "Delivered" ||
      order.orderStatus === "Cancelled"
    ) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because it is already ${order.orderStatus}`,
      });
    }

    // Shipped order cancel nahi karne denge
    if (order.orderStatus === "Shipped") {
      return res.status(400).json({
        success: false,
        message: "Shipped order cannot be cancelled",
      });
    }

    order.orderStatus = "Cancelled";

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.log("CANCEL ORDER ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Get Seller Orders
// =====================================================

export const getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate({
        path: "orderItems.product",
        select: "name price images sellerId",
      })
      .populate("user", "name phone email")
      .sort({ createdAt: -1 });

    // Sirf wahi orders jisme seller ka product hai
    const sellerOrders = orders.filter((order) =>
      order.orderItems.some(
        (item) =>
          item.product &&
          item.product.sellerId &&
          item.product.sellerId.toString() === req.user._id.toString(),
      ),
    );

    res.status(200).json({
      success: true,
      orders: sellerOrders,
    });
  } catch (error) {
    console.log("GET SELLER ORDERS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =====================================================
// Update Order Status - Seller
// =====================================================

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    // Allowed statuses
    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    // Order find karo
    const order = await Order.findById(id).populate("orderItems.product");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Check karo ki order me seller ka product hai ya nahi
    const sellerOwnsOrder = order.orderItems.some(
      (item) =>
        item.product &&
        item.product.sellerId &&
        item.product.sellerId.toString() === req.user._id.toString(),
    );

    if (!sellerOwnsOrder) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this order",
      });
    }

    // Cancelled order ko dobara update nahi karenge
    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled order cannot be updated",
      });
    }

    order.orderStatus = orderStatus;

    // COD order delivered hone par payment paid mark karo
if (
  order.paymentMethod === "COD" &&
  orderStatus === "Delivered"
) {
  order.isPaid = true;
  order.paidAt = new Date();
}

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    console.log("UPDATE ORDER STATUS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
