require("dotenv").config();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const express = require("express");
const cookieParser = require("cookie-parser");
const Customer = require("./models/customer.model");
const Product = require("./models/product.model");
const Order = require("./models/order.model");
const orderRoutes = require("./routes/order.routes");
const cartRoutes = require("./routes/cart.routes");

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/orders", orderRoutes);
app.use("/cart", cartRoutes);

async function runOrderTests() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for Order Tests");

    const PORT = 3005;
    const server = app.listen(PORT);
    const baseURL = `http:

    let passed = 0;
    let failed = 0;

    function assert(desc, condition, details = "") {
        if (condition) {
            console.log(`✅ PASS: ${desc}`);
            passed++;
        } else {
            console.error(`❌ FAIL: ${desc} ${details}`);
            failed++;
        }
    }

    try {
        let product = await Product.create({
            name: "Test Mechanical Keyboard",
            description: "High quality mechanical keyboard",
            price: 2999,
            category: "Electronics",
            image: "https:
            stock: 5
        });
        const productId = product._id.toString();
        const testEmailA = `ordertest_a_${Date.now()}@shopkart.test`;
        const userA = await Customer.create({
            fullName: "Aarav Sharma",
            email: testEmailA,
            password: "password123",
            phone: "9876543210",
            cart: []
        });
        const tokenA = jwt.sign({ id: userA._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1h" });
        const testEmailB = `ordertest_b_${Date.now()}@shopkart.test`;
        const userB = await Customer.create({
            fullName: "Rohan Varma",
            email: testEmailB,
            password: "password123",
            phone: "9876543211",
            cart: []
        });
        const tokenB = jwt.sign({ id: userB._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1h" });

        const validShipping = {
            fullName: "Aarav Sharma",
            phone: "9876543210",
            addressLine1: "22 MG Road",
            city: "Bengaluru",
            state: "Karnataka",
            pincode: "560001"
        };
        const resUnauth = await fetch(`${baseURL}/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ shippingAddress: validShipping })
        });
        assert("Test 10 - Unauthenticated request returns 401", resUnauth.status === 401);
        const resEmptyCart = await fetch(`${baseURL}/orders/create-payment-order`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tokenA}`
            },
            body: JSON.stringify({ shippingAddress: validShipping })
        });
        assert("Test 1 - Empty cart returns 400 Bad Request", resEmptyCart.status === 400);
        userA.cart = [{ product: product._id, quantity: 2 }];
        await userA.save();
        const resCreateOrder = await fetch(`${baseURL}/orders/create-payment-order`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tokenA}`
            },
            body: JSON.stringify({
                shippingAddress: validShipping,
                totalAmount: 1
            })
        });
        const createData = await resCreateOrder.json();
        assert("Test 2 - Create payment order returns 201", resCreateOrder.status === 201);
        assert("Create order response contains shopKartOrderId", !!createData.shopKartOrderId);
        assert("Create order response contains razorpayOrderId", !!createData.razorpayOrderId);
        assert(
            "Test 9 - Fake total ignored, server calculates correct total in paise (599800)",
            createData.amount === 599800,
            `Expected 599800, got ${createData.amount}`
        );

        const shopKartOrderId = createData.shopKartOrderId;
        const razorpayOrderId = createData.razorpayOrderId;
        const resCheckCartBefore = await fetch(`${baseURL}/cart`, {
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const cartBeforeData = await resCheckCartBefore.json();
        assert("Test 3 - Cart NOT cleared before payment verification", cartBeforeData.cart?.length === 1);
        const resInvalidSig = await fetch(`${baseURL}/orders/verify-payment`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tokenA}`
            },
            body: JSON.stringify({
                shopKartOrderId,
                razorpay_order_id: razorpayOrderId,
                razorpay_payment_id: "pay_test_123456",
                razorpay_signature: "invalid_tampered_signature"
            })
        });
        assert("Test 4 - Invalid payment signature returns 400", resInvalidSig.status === 400);
        const orderDocAfterFailedSig = await Order.findById(shopKartOrderId);
        assert("Order paymentStatus is not PAID on invalid signature", orderDocAfterFailedSig.paymentStatus !== "PAID");
        const resCheckCartAfterFailed = await fetch(`${baseURL}/cart`, {
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const cartAfterFailedData = await resCheckCartAfterFailed.json();
        assert("Cart NOT cleared on payment signature failure", cartAfterFailedData.cart?.length === 1);
        const paymentId = "pay_valid_" + Date.now();
        const secret = process.env.RAZORPAY_KEY_SECRET;
        const bodyToSign = razorpayOrderId + "|" + paymentId;
        const validSignature = crypto.createHmac("sha256", secret).update(bodyToSign).digest("hex");

        const resValidSig = await fetch(`${baseURL}/orders/verify-payment`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tokenA}`
            },
            body: JSON.stringify({
                shopKartOrderId,
                razorpay_order_id: razorpayOrderId,
                razorpay_payment_id: paymentId,
                razorpay_signature: validSignature
            })
        });
        const validSigData = await resValidSig.json();
        assert("Test 5 - Valid payment verification returns 200", resValidSig.status === 200);
        assert("Payment verified response has success: true", validSigData.success === true);
        assert("Order status is PLACED", validSigData.order.status === "PLACED");
        assert("Order paymentStatus is PAID", validSigData.order.paymentStatus === "PAID");
        assert("Order has razorpayPaymentId saved", validSigData.order.razorpayPaymentId === paymentId);
        const resCheckCartAfterSuccess = await fetch(`${baseURL}/cart`, {
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const cartAfterSuccessData = await resCheckCartAfterSuccess.json();
        assert("Test 6 - Cart is cleared after successful payment verification", cartAfterSuccessData.cart?.length === 0);
        const updatedProduct = await Product.findById(productId);
        assert("Inventory stock decremented correctly (5 -> 3)", updatedProduct.stock === 3, `got ${updatedProduct.stock}`);
        const resGetOrders = await fetch(`${baseURL}/orders`, {
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const getOrdersData = await resGetOrders.json();
        assert("Test 7 - GET /orders returns 200", resGetOrders.status === 200);
        assert("GET /orders contains 1 order", getOrdersData.orders?.length === 1);
        assert("Order snapshot contains product name", getOrdersData.orders[0].items[0].name === "Test Mechanical Keyboard");
        assert("Order snapshot contains price 2999", getOrdersData.orders[0].items[0].price === 2999);
        const resOtherUserOrder = await fetch(`${baseURL}/orders/${shopKartOrderId}`, {
            headers: { Authorization: `Bearer ${tokenB}` }
        });
        assert("Test 11 - User B cannot access User A's order (returns 403 Forbidden)", resOtherUserOrder.status === 403);
        const resOwnOrder = await fetch(`${baseURL}/orders/${shopKartOrderId}`, {
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        assert("GET /orders/:id for owner returns 200", resOwnOrder.status === 200);
        userB.cart = [{ product: product._id, quantity: 4 }];
        await userB.save();

        const resInsufficient = await fetch(`${baseURL}/orders/create-payment-order`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tokenB}`
            },
            body: JSON.stringify({ shippingAddress: validShipping })
        });
        assert("Test 8 - Insufficient stock rejects order with 400 Bad Request", resInsufficient.status === 400);
        const insufficientData = await resInsufficient.json();
        assert("Insufficient stock error message mentions stock", insufficientData.message.includes("Insufficient stock"));
        const resUpdateStatus = await fetch(`${baseURL}/orders/${shopKartOrderId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tokenA}`
            },
            body: JSON.stringify({ status: "CONFIRMED" })
        });
        const updateStatusData = await resUpdateStatus.json();
        assert("Bonus - Update order status to CONFIRMED returns 200", resUpdateStatus.status === 200);
        assert("Order status updated to CONFIRMED", updateStatusData.order.status === "CONFIRMED");
        await Order.findByIdAndDelete(shopKartOrderId);
        await Customer.findByIdAndDelete(userA._id);
        await Customer.findByIdAndDelete(userB._id);
        await Product.findByIdAndDelete(productId);

        console.log(`\n========================================`);
        console.log(`Order Tests Completed: ${passed} passed, ${failed} failed.`);
        console.log(`========================================\n`);
    } catch (err) {
        console.error("Test execution failed:", err);
    } finally {
        server.close();
        await mongoose.disconnect();
        process.exit(failed > 0 ? 1 : 0);
    }
}

runOrderTests();
