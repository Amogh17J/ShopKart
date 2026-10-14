const bcrypt = require("bcryptjs");
const Customer = require("../models/customer.model");
const generateToken = require("../utils/generateToken");

const registerCustomer = async (req, res) => {
    try {
        const { fullName, email, password, phone } = req.body;

        if (!fullName?.trim() || !email?.trim() || !password || !phone?.trim()) {
            return res.status(400).json({ message: "All fields are mandatory" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingCustomer = await Customer.findOne({
            email: { $regex: new RegExp(`^${normalizedEmail}$`, "i") }
        });

        if (existingCustomer) {
            return res.status(409).json({ message: "Email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password.trim(), salt);

        const customer = new Customer({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone.trim()
        });

        await customer.save();

        const token = generateToken(res, customer._id);

        res.status(201).json({
            success: true,
            message: "Customer registered successfully",
            token,
            customer: {
                _id: customer._id,
                fullName: customer.fullName,
                email: customer.email,
                phone: customer.phone
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "Email already exists" });
        }
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const loginCustomer = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(`[LOGIN ATTEMPT] Received email: "${email}"`);

        if (!email?.trim() || !password) {
            console.log("[LOGIN FAILED] Missing email or password");
            return res.status(400).json({ message: "Email and password are required" });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const customer = await Customer.findOne({
            email: { $regex: new RegExp(`^${normalizedEmail}$`, "i") }
        });

        if (!customer) {
            console.log(`[LOGIN FAILED] Customer not found for email: "${normalizedEmail}"`);
            return res.status(401).json({ message: "Invalid credentials" });
        }

        console.log(`[LOGIN FOUND] Found customer ID: ${customer._id}, stored password starts with: ${customer.password?.slice(0, 7)}`);

        let isMatch = false;

        if (
            customer.password &&
            (customer.password.startsWith("$2a$") ||
             customer.password.startsWith("$2b$") ||
             customer.password.startsWith("$2y$"))
        ) {
            isMatch = await bcrypt.compare(password, customer.password);

            if (!isMatch && password.trim() !== password) {
                isMatch = await bcrypt.compare(password.trim(), customer.password);
            }
        } else if (customer.password) {
            isMatch = (password === customer.password || password.trim() === customer.password);
            if (isMatch) {
                const salt = await bcrypt.genSalt(10);
                customer.password = await bcrypt.hash(password.trim(), salt);
                await customer.save();
                console.log(`[LOGIN UPGRADE] Upgraded plaintext password to bcrypt hash for: ${customer.email}`);
            }
        }

        console.log(`[LOGIN MATCH RESULT]: ${isMatch}`);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = generateToken(res, customer._id);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            customer: {
                _id: customer._id,
                fullName: customer.fullName,
                email: customer.email,
                phone: customer.phone
            }
        });
    } catch (error) {
        console.error("[LOGIN ERROR]:", error);
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

const getProfile = async (req, res) => {
    try {
        const userId = req.user?.id || req.user?._id;
        const customer = await Customer.findById(userId).select("-password -__v");
        if (!customer) {
            return res.status(401).json({ message: "Customer not found" });
        }

        res.status(200).json({
            success: true,
            customer: customer
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

const logoutCustomer = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax",
        path: "/"
    });
    res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};

const changePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const userId = req.user?.id || req.user?._id;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({ message: "Both old and new passwords are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "New password must be at least 6 characters" });
        }

        const customer = await Customer.findById(userId);
        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        let isMatch = false;
        if (
            customer.password &&
            (customer.password.startsWith("$2a$") ||
             customer.password.startsWith("$2b$") ||
             customer.password.startsWith("$2y$"))
        ) {
            isMatch = await bcrypt.compare(oldPassword, customer.password);
            if (!isMatch && oldPassword.trim() !== oldPassword) {
                isMatch = await bcrypt.compare(oldPassword.trim(), customer.password);
            }
        } else {
            isMatch = (oldPassword === customer.password || oldPassword.trim() === customer.password);
        }

        if (!isMatch) {
            return res.status(401).json({ message: "Incorrect old password" });
        }

        const salt = await bcrypt.genSalt(10);
        customer.password = await bcrypt.hash(newPassword.trim(), salt);
        await customer.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

module.exports = {
    registerCustomer,
    loginCustomer,
    getProfile,
    logoutCustomer,
    changePassword
};