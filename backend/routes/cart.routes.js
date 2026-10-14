const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/auth.middleware");
const {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart
} = require("../controllers/cart.controller");

router.post("/:productId", verifyToken, addToCart);
router.get("/", verifyToken, getCart);
router.patch("/:productId", verifyToken, updateCartQuantity);
router.delete("/:productId", verifyToken, removeFromCart);

module.exports = router;
