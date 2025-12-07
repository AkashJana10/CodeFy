import Razorpay from "razorpay";
import Order from "../models/order.models.js";
import crypto from "crypto";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "",
});

export const createSubscription = async (req, res) => {
  const { amount, planType } = req.body;
  const userId = req.user._id;

  try {
    const order = await razorpay.orders.create({
      amount: Number(amount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    await Order.create({
      userId: userId,
      order_id: order.id,
      amount: amount,
      razorpay_order_id: order.id,
      planType: planType,
    });

    return res.status(200).json({
      order,
      message: `${amount} received`,
    });
  } catch (error) {
    console.log("Error in create Subscription", err);
    return res.status(500).json({
      message: "Something went wrong in checkout",
      error: error.message,
    });
  }
};

export const verification = async (req, res) => {
  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } =
    req.body;

  try {
    const body_data = razorpay_order_id + "|" + razorpay_payment_id;

    const expect = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(body_data)
      .digest("hex");

    const isValid = expect === razorpay_signature;

    if (isValid) {
      console.log("Payment is successful");

      await Order.findOneAndUpdate(
        { razorpay_order_id: razorpay_order_id },
        {
          $set: {
            razorpay_payment_id: razorpay_payment_id,
            razorpay_signature: razorpay_signature,
            status: "paid",
          },
        }
      );

      return res.status(200).json({
        status: "paid",
        message: "payment successfully",
        success: true,
      });
    } else {
      await Order.findOneAndUpdate(
        { razorpay_order_id: razorpay_order_id },
        {
          $set: {
            status: "failed",
          },
        }
      );

      return res
        .status(200)
        .json({ status: "failed", message: "payment failed", success: false });
    }
  } catch (error) {
    console.log("Verification error:", error);
    return res
      .status(500)
      .json({ status: "error", message: error.message, success: false });
  }
};

export const getOrderStatus = async (req, res) => {
  try {
    const userId = req.user._id;
    const order = await Order.findOne({
      userId,
      status:"paid"
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    return res.status(200).json({
      status: order.status,
      amount: order.amount,
      success: true,
      message: "Subcribed user",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: error.message,
      success: false,
    });
  }
};
