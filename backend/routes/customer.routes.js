const express = require("express");
const router = express.Router();
const {
    registerCustomer,
    loginCustomer,
    getProfile,
    logoutCustomer,
    changePassword
} = require("../controllers/customer.controller.js");
const verifyToken = require("../middlewares/auth.middleware.js");

router.post("/register", registerCustomer);
router.post("/login", loginCustomer);

router.get("/me", verifyToken, getProfile);
router.post("/logout", verifyToken, logoutCustomer);
router.patch("/change-password", verifyToken, changePassword);

module.exports = router;