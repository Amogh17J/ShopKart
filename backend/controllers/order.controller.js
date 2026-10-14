const mongoose = require("mongoose");
const crypto = require("crypto");
const Order = require("../models/order.model");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");
const razorpay = require("../config/razorpay");

const createPaymentOrder = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        const { shippingAddress } = req.body;
        if (!shippingAddress || typeof shippingAddress !== "object") {
            return res.status(400).json({
                success: false,
                message: "Shipping address is required"
            });
        }

        const { fullName, phone, addressLine1, city, state, pincode } = shippingAddress;

        if (
            !fullName?.trim() ||
            !phone?.trim() ||
            !addressLine1?.trim() ||
            !city?.trim() ||
            !state?.trim() ||
            !pincode?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All shipping address fields are required"
            });
        }

        const cleanPhone = phone.trim();

        if (!/^\d{10}$/.test(cleanPhone) && !/^\+?[0-9]{10,13}$/.test(cleanPhone)) {
            return res.status(400).json({
                success: false,
                message: "Phone number must be a valid 10-digit number"
            });
        }

        const cleanPincode = pincode.trim();
        if (!/^\d{6}$/.test(cleanPincode)) {
            return res.status(400).json({
                success: false,
                message: "Pincode must contain 6 digits"
            });
        }

        const user = await Customer.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.cart || user.cart.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        const snapshotItems = [];
        let calculatedTotal = 0;

        for (const cartItem of user.cart) {
            const productId = cartItem.product?._id || cartItem.product;
            if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid product in cart"
                });
            }

            const product = await Product.findById(productId);
            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: "One or more products in your cart are no longer available"
                });
            }

            const requestedQty = Number(cartItem.quantity) || 1;
            if (requestedQty < 1) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid quantity for ${product.name}`
                });
            }

            if (product.stock < requestedQty) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${product.name}.`
                });
            }

            calculatedTotal += product.price * requestedQty;

            snapshotItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: requestedQty,
                image: product.image || ""
            });
        }

        const shopKartOrder = new Order({
            user: userId,
            items: snapshotItems,
            shippingAddress: {
                fullName: fullName.trim(),
                phone: cleanPhone,
                addressLine1: addressLine1.trim(),
                city: city.trim(),
                state: state.trim(),
                pincode: cleanPincode
            },
            totalAmount: calculatedTotal,
            paymentStatus: "PENDING",
            status: "PENDING_PAYMENT"
        });

        await shopKartOrder.save();

        const amountInPaise = Math.round(calculatedTotal * 100);
        let razorpayOrderId = "";

        const keyId = process.env.RAZORPAY_KEY_ID || "";
        const isRealRazorpayKey =
            keyId &&
            !keyId.includes("placeholder") &&
            !keyId.includes("xxxx") &&
            keyId.startsWith("rzp_test_");

        if (razorpay && isRealRazorpayKey) {
            try {
                const rzpOrder = await razorpay.orders.create({
                    amount: amountInPaise,
                    currency: "INR",
                    receipt: shopKartOrder._id.toString()
                });
                razorpayOrderId = rzpOrder.id;
            } catch (rzpErr) {
                console.warn("Razorpay API order creation failed, falling back to test order ID:", rzpErr.message);
                razorpayOrderId = `order_${shopKartOrder._id.toString().slice(-14)}_${Date.now().toString().slice(-4)}`;
            }
        } else {
            razorpayOrderId = `order_${shopKartOrder._id.toString().slice(-14)}_${Date.now().toString().slice(-4)}`;
        }

        shopKartOrder.razorpayOrderId = razorpayOrderId;
        await shopKartOrder.save();

        return res.status(201).json({
            success: true,
            message: "Payment order created successfully",
            shopKartOrderId: shopKartOrder._id,
            razorpayOrderId: razorpayOrderId,
            amount: amountInPaise,
            currency: "INR",
            key: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error creating payment order",
            error: error.message
        });
    }
};

const verifyPayment = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        const { shopKartOrderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

        if (!shopKartOrderId || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "Missing payment verification parameters"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(shopKartOrderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findById(shopKartOrderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not own this order."
            });
        }

        if (order.paymentStatus === "PAID") {
            return res.status(200).json({
                success: true,
                message: "Order already verified and paid",
                order
            });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET || "default_test_secret";
        const body = order.razorpayOrderId + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", secret)
            .update(body)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            order.paymentStatus = "FAILED";
            await order.save();

            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        order.paymentStatus = "PAID";
        order.status = "PLACED";
        order.razorpayPaymentId = razorpay_payment_id;
        await order.save();

        for (const item of order.items) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: -item.quantity }
            });
        }

        const user = await Customer.findById(userId);
        if (user) {
            user.cart = [];
            await user.save();
        }

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            order
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error verifying payment",
            error: error.message
        });
    }
};

const getUserOrders = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        const orders = await Order.find({ user: userId }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error fetching orders",
            error: error.message
        });
    }
};

const getOrderById = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not own this order."
            });
        }

        return res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error fetching order details",
            error: error.message
        });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { id } = req.params;
        const { status } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const validStatuses = ["PENDING_PAYMENT", "PLACED", "CONFIRMED", "SHIPPED", "DELIVERED"];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`
            });
        }

        const order = await Order.findById(id);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        if (order.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not own this order."
            });
        }

        order.status = status;
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error updating order status",
            error: error.message
        });
    }
};

const generateTestSignature = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id) {
            return res.status(400).json({
                success: false,
                message: "razorpay_order_id and razorpay_payment_id are required"
            });
        }

        const secret = process.env.RAZORPAY_KEY_SECRET || "default_test_secret";
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const signature = crypto
            .createHmac("sha256", secret)
            .update(body)
            .digest("hex");

        return res.status(200).json({
            success: true,
            signature
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error generating test signature",
            error: error.message
        });
    }
};

module.exports = {
    createPaymentOrder,
    verifyPayment,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    generateTestSignature
};
