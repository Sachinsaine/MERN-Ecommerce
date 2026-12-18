/* eslint-disable no-undef */
const razorpay = require("../config/razorpay");

const createOrder = async (req, res) => {
  try {
    const options = {
      amount: 50000,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return res.status(200).json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    console.error("Razorpay Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order",
    });
  }
};

module.exports = { createOrder };
