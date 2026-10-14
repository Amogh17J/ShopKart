const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/auth.middleware");
const {
    createPaymentOrder,
    verifyPayment,
    getUserOrders,
    getOrderById,
    updateOrderStatus,
    generateTestSignature
} = require("../controllers/order.controller");

router.post("/create-payment-order", verifyToken, createPaymentOrder);
router.post("/", verifyToken, createPaymentOrder);
router.post("/verify-payment", verifyToken, verifyPayment);
router.get("/", verifyToken, getUserOrders);
router.get("/:id", verifyToken, getOrderById);
router.patch("/:id/status", verifyToken, updateOrderStatus);
router.post("/test-signature", verifyToken, generateTestSignature);

module.exports = router;
