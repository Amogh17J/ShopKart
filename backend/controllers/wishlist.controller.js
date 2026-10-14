const mongoose = require("mongoose");
const Customer = require("../models/customer.model");
const Product = require("../models/product.model");

const addToWishlist = async (req, res) => {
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

        if (!user.wishlist) {
            user.wishlist = [];
        }

        const isAlreadyWishlisted = user.wishlist.some(
            (id) => id.toString() === productId
        );

        if (isAlreadyWishlisted) {
            return res.status(409).json({
                success: false,
                message: "Product already in wishlist"
            });
        }

        user.wishlist.push(productId);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Product added to wishlist"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error adding product to wishlist",
            error: error.message
        });
    }
};

const getWishlist = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized. User ID not found."
            });
        }

        const user = await Customer.findById(userId).populate({
            path: "wishlist",
            select: "_id name price category image stock description createdAt"
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const validWishlist = (user.wishlist || []).filter((item) => item !== null);

        return res.status(200).json({
            success: true,
            count: validWishlist.length,
            wishlist: validWishlist
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error fetching wishlist",
            error: error.message
        });
    }
};

const removeFromWishlist = async (req, res) => {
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

        if (!user.wishlist) {
            user.wishlist = [];
        }

        const productIndex = user.wishlist.findIndex(
            (id) => (id._id || id).toString() === productId
        );

        if (productIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Product not in wishlist"
            });
        }

        user.wishlist.splice(productIndex, 1);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from wishlist"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error removing product from wishlist",
            error: error.message
        });
    }
};

const toggleWishlist = async (req, res) => {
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

        if (!user.wishlist) {
            user.wishlist = [];
        }

        const index = user.wishlist.findIndex(
            (id) => (id._id || id).toString() === productId
        );

        if (index > -1) {
            user.wishlist.splice(index, 1);
            await user.save();
            return res.status(200).json({
                success: true,
                saved: false,
                message: "Product removed from wishlist"
            });
        } else {
            user.wishlist.push(productId);
            await user.save();
            return res.status(200).json({
                success: true,
                saved: true,
                message: "Product added to wishlist"
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error toggling wishlist",
            error: error.message
        });
    }
};

module.exports = {
    addToWishlist,
    getWishlist,
    removeFromWishlist,
    toggleWishlist
};
