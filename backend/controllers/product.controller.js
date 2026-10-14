const mongoose = require("mongoose");
const Product = require("../models/product.model");

const createProduct = async (req, res) => {
    try {
        const { name, description, price, category, image, stock } = req.body;

        if (
            name === undefined ||
            description === undefined ||
            price === undefined ||
            category === undefined ||
            image === undefined ||
            stock === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields. name, description, price, category, image, and stock are required."
            });
        }

        if (
            typeof name !== "string" || !name.trim() ||
            typeof description !== "string" || !description.trim() ||
            typeof category !== "string" || !category.trim() ||
            typeof image !== "string" || !image.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Fields name, description, category, and image must be non-empty strings."
            });
        }

        const numericPrice = Number(price);
        if (typeof price !== "number" || isNaN(numericPrice) || numericPrice <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid price. Price must be greater than 0."
            });
        }

        const numericStock = Number(stock);
        if (typeof stock !== "number" || isNaN(numericStock) || numericStock < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid stock. Stock cannot be negative."
            });
        }

        const newProduct = new Product({
            name: name.trim(),
            description: description.trim(),
            price: numericPrice,
            category: category.trim(),
            image: image.trim(),
            stock: numericStock
        });

        const savedProduct = await newProduct.save();

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            product: savedProduct
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        return res.status(500).json({
            success: false,
            message: "Server error creating product",
            error: error.message
        });
    }
};

const getAllProducts = async (req, res) => {
    try {
        const { search, category, sort } = req.query;

        const query = {};

        if (search && search.trim()) {
            query.name = { $regex: search.trim(), $options: "i" };
        }

        if (category && category.trim() && category.trim().toLowerCase() !== "all") {
            query.category = { $regex: new RegExp(`^${category.trim()}$`, "i") };
        }

        let sortOption = { createdAt: -1 };
        if (sort === "price_asc") {
            sortOption = { price: 1 };
        } else if (sort === "price_desc") {
            sortOption = { price: -1 };
        }

        const products = await Product.find(query)
            .sort(sortOption)
            .select("_id name description price category image stock createdAt");

        return res.status(200).json({
            success: true,
            count: products.length,
            products: products
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error fetching products",
            error: error.message
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        return res.status(200).json({
            success: true,
            product: product
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error fetching product",
            error: error.message
        });
    }
};

module.exports = {
    createProduct,
    getAllProducts,
    getProductById
};
