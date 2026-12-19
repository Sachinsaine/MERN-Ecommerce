/* eslint-disable no-undef */
const razorpay = require("../config/razorpay");
const Order = require("../models/order");
const crypto = require("crypto");

const createOrder = async (req, res) => {
  try {
    const options = {
      amount: 50000,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    const newOrder = await Order.create({
      user: req.user.id,
      items: [],
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      razorpayOrderId: razorpayOrder.id,
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: newOrder,
      razorpayOrder,
    });
  } catch (error) {
    console.error("Razorpay Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};

const verifyOrder = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    // 1. Validate request data
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment details are missing",
      });
    }

    // 2. Generate signature using Razorpay secret
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    // 3. Compare signatures safely
    const received = Buffer.from(razorpay_signature, "hex");
    const generated = Buffer.from(generatedSignature, "hex");

    if (
      received.length !== generated.length ||
      !crypto.timingSafeEqual(received, generated)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // 4. Find order in MongoDB
    const findOrder = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
    });

    if (!findOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // 5. Update order status
    if (findOrder.status === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
      });
    }
    findOrder.razorpayPaymentId = razorpay_payment_id;
    findOrder.status = "paid";

    await findOrder.save();

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      order: findOrder,
    });
  } catch (error) {
    console.error("Payment Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

module.exports = { createOrder, verifyOrder };
