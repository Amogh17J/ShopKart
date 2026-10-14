require("dotenv").config();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const express = require("express");
const cookieParser = require("cookie-parser");
const Customer = require("./models/customer.model");
const Product = require("./models/product.model");
const wishlistRoutes = require("./routes/wishlist.routes");
const productRoutes = require("./routes/product.routes");

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/wishlist", wishlistRoutes);
app.use("/products", productRoutes);

async function runWishlistTests() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for Wishlist Tests");

    const server = app.listen(3002);
    const baseURL = "http://localhost:3002/wishlist";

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
        let product = await Product.findOne();
        if (!product) {
            product = await Product.create({
                name: "Test Mechanical Keyboard",
                description: "Test description",
                price: 2999,
                category: "Electronics",
                image: "https://example.com/test.jpg",
                stock: 10
            });
        }
        const productId = product._id.toString();

        const testEmailA = `testuserA_${Date.now()}@shopkart.test`;
        const userA = await Customer.create({
            fullName: "Test User A",
            email: testEmailA,
            password: "password123",
            phone: "9998887771",
            wishlist: []
        });
        const tokenA = jwt.sign({ id: userA._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1h" });

        const testEmailB = `testuserB_${Date.now()}@shopkart.test`;
        const userB = await Customer.create({
            fullName: "Test User B",
            email: testEmailB,
            password: "password123",
            phone: "9998887772",
            wishlist: []
        });
        const tokenB = jwt.sign({ id: userB._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1h" });

        const resUnauth = await fetch(`${baseURL}`);
        assert("GET /wishlist unauthenticated returns 401", resUnauth.status === 401);

        const resUnauthAdd = await fetch(`${baseURL}/${productId}`, { method: "POST" });
        assert("POST /wishlist/:productId unauthenticated returns 401", resUnauthAdd.status === 401);

        const resInvalidId = await fetch(`${baseURL}/not-a-valid-id`, {
            method: "POST",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        assert("POST /wishlist/invalidId returns 400", resInvalidId.status === 400);

        const fakeProductId = new mongoose.Types.ObjectId().toString();
        const resNotFound = await fetch(`${baseURL}/${fakeProductId}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        assert("POST /wishlist/nonExistentId returns 404", resNotFound.status === 404);

        const resAdd = await fetch(`${baseURL}/${productId}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const dataAdd = await resAdd.json();
        assert("POST /wishlist/:productId returns 200/201 on success", resAdd.status === 200 || resAdd.status === 201);
        assert("POST response has success: true", dataAdd.success === true);

        const resDup = await fetch(`${baseURL}/${productId}`, {
            method: "POST",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        assert("POST /wishlist/:productId duplicate returns 409 Conflict", resDup.status === 409);

        const resGet = await fetch(`${baseURL}`, {
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const dataGet = await resGet.json();
        assert("GET /wishlist returns 200", resGet.status === 200);
        assert("GET /wishlist count is 1", dataGet.count === 1);
        assert("GET /wishlist product is populated with name", dataGet.wishlist[0].name === product.name);
        assert("GET /wishlist product is populated with price", dataGet.wishlist[0].price === product.price);

        const resGetB = await fetch(`${baseURL}`, {
            headers: { Authorization: `Bearer ${tokenB}` }
        });
        const dataGetB = await resGetB.json();
        assert("User B's wishlist is separate and empty (count 0)", dataGetB.count === 0 && dataGetB.wishlist.length === 0);

        const resRemove = await fetch(`${baseURL}/${productId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const dataRemove = await resRemove.json();
        assert("DELETE /wishlist/:productId returns 200", resRemove.status === 200);
        assert("DELETE response has success: true", dataRemove.success === true);

        const resRemoveAgain = await fetch(`${baseURL}/${productId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        assert("DELETE /wishlist/:productId when not in wishlist returns 404", resRemoveAgain.status === 404);

        const resToggleOn = await fetch(`${baseURL}/${productId}/toggle`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const dataToggleOn = await resToggleOn.json();
        assert("PATCH toggle adds product (saved: true)", dataToggleOn.saved === true);

        const resToggleOff = await fetch(`${baseURL}/${productId}/toggle`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${tokenA}` }
        });
        const dataToggleOff = await resToggleOff.json();
        assert("PATCH toggle removes product (saved: false)", dataToggleOff.saved === false);

        await Customer.findByIdAndDelete(userA._id);
        await Customer.findByIdAndDelete(userB._id);

        console.log(`\nWishlist Tests Completed: ${passed} passed, ${failed} failed.`);
    } catch (err) {
        console.error("Test execution failed:", err);
    } finally {
        server.close();
        await mongoose.disconnect();
        process.exit(failed > 0 ? 1 : 0);
    }
}

runWishlistTests();
