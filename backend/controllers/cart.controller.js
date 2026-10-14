const mongoose = require("mongoose");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");

const addToCart = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { productId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const user = await Customer.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.cart) {
            user.cart = [];
        }

        const existingItemIndex = user.cart.findIndex(
            (item) => (item.product?._id || item.product).toString() === productId
        );

        if (existingItemIndex === -1) {
            if (product.stock < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Product is out of stock"
                });
            }

            user.cart.push({
                product: productId,
                quantity: 1
            });
        } else {
            const nextQuantity = user.cart[existingItemIndex].quantity + 1;

            if (nextQuantity > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: "Requested quantity exceeds available stock"
                });
            }

            user.cart[existingItemIndex].quantity = nextQuantity;
        }

        await user.save();

        await user.populate({
            path: "cart.product",
            select: "_id name price category image stock description"
        });

        const validCart = (user.cart || []).filter((item) => item.product !== null);

        return res.status(200).json({
            success: true,
            message: "Cart updated",
            cart: validCart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error adding product to cart",
            error: error.message
        });
    }
};

const getCart = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        const user = await Customer.findById(userId).populate({
            path: "cart.product",
            select: "_id name price category image stock description"
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const validCart = (user.cart || []).filter((item) => item.product !== null);

        return res.status(200).json({
            success: true,
            cart: validCart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error fetching cart",
            error: error.message
        });
    }
};

const updateCartQuantity = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        if (quantity === undefined || typeof quantity !== "number" || isNaN(quantity)) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be a valid number"
            });
        }

        if (quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1"
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                success: false,
                message: "Quantity exceeds available stock"
            });
        }

        const user = await Customer.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.cart) {
            user.cart = [];
        }

        const itemIndex = user.cart.findIndex(
            (item) => (item.product?._id || item.product).toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Product not in cart"
            });
        }

        user.cart[itemIndex].quantity = Math.floor(quantity);
        await user.save();

        await user.populate({
            path: "cart.product",
            select: "_id name price category image stock description"
        });

        const validCart = (user.cart || []).filter((item) => item.product !== null);

        return res.status(200).json({
            success: true,
            message: "Cart updated",
            cart: validCart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error updating cart quantity",
            error: error.message
        });
    }
};

const removeFromCart = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const { productId } = req.params;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const user = await Customer.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.cart) {
            user.cart = [];
        }

        const itemIndex = user.cart.findIndex(
            (item) => (item.product?._id || item.product).toString() === productId
        );

        if (itemIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Product not in cart"
            });
        }

        user.cart.splice(itemIndex, 1);
        await user.save();

        await user.populate({
            path: "cart.product",
            select: "_id name price category image stock description"
        });

        const validCart = (user.cart || []).filter((item) => item.product !== null);

        return res.status(200).json({
            success: true,
            message: "Product removed from cart",
            cart: validCart
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error removing product from cart",
            error: error.message
        });
    }
};

module.exports = {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart
};
