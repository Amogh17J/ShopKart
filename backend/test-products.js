require("dotenv").config();
const mongoose = require("mongoose");
const express = require("express");
const productRoutes = require("./routes/product.routes");

const app = express();
app.use(express.json());
app.use("/products", productRoutes);

async function runTests() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB for tests");

    const server = app.listen(3001);
    const baseURL = "http://localhost:3001/products";

    let passed = 0;
    let failed = 0;

    async function assert(desc, condition, details = "") {
        if (condition) {
            console.log(`✅ PASS: ${desc}`);
            passed++;
        } else {
            console.error(`❌ FAIL: ${desc} ${details}`);
            failed++;
        }
    }

    try {
        const resAll = await fetch(`${baseURL}`);
        const dataAll = await resAll.json();
        assert("GET /products returns 200", resAll.status === 200);
        assert("GET /products has success: true", dataAll.success === true);
        assert("GET /products returns array of products", Array.isArray(dataAll.products));
        assert("GET /products returns count", typeof dataAll.count === "number" && dataAll.count > 0);

        const sampleId = dataAll.products[0]._id;

        const resSingle = await fetch(`${baseURL}/${sampleId}`);
        const dataSingle = await resSingle.json();
        assert("GET /products/:id returns 200", resSingle.status === 200);
        assert("GET /products/:id returns product", dataSingle.product && dataSingle.product._id === sampleId);

        const resInvalidId = await fetch(`${baseURL}/not-a-valid-id`);
        assert("GET /products/:id with invalid ID returns 400", resInvalidId.status === 400);

        const fakeValidId = new mongoose.Types.ObjectId();
        const resNotFound = await fetch(`${baseURL}/${fakeValidId}`);
        assert("GET /products/:id with non-existent ID returns 404", resNotFound.status === 404);

        const resMissing = await fetch(baseURL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: "Incomplete item" })
        });
        assert("POST /products with missing fields returns 400", resMissing.status === 400);

        const resInvalidPrice = await fetch(baseURL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test Item",
                description: "Test description",
                price: -10,
                category: "Electronics",
                image: "https://example.com/test.jpg",
                stock: 5
            })
        });
        assert("POST /products with negative price returns 400", resInvalidPrice.status === 400);

        const resInvalidStock = await fetch(baseURL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test Item",
                description: "Test description",
                price: 100,
                category: "Electronics",
                image: "https://example.com/test.jpg",
                stock: -1
            })
        });
        assert("POST /products with negative stock returns 400", resInvalidStock.status === 400);

        const uniqueName = `Test Mechanical Keyboard ${Date.now()}`;
        const resCreate = await fetch(baseURL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: uniqueName,
                description: "RGB mechanical keyboard with blue switches.",
                price: 2999,
                category: "Electronics",
                image: "https://example.com/keyboard.jpg",
                stock: 10
            })
        });
        const dataCreate = await resCreate.json();
        assert("POST /products returns 201 on success", resCreate.status === 201);
        assert("POST /products returns created product", dataCreate.product && dataCreate.product.name === uniqueName);

        if (dataCreate.product?._id) {
            const Product = require("./models/product.model");
            await Product.findByIdAndDelete(dataCreate.product._id);
        }

        const resSearch = await fetch(`${baseURL}?search=keyboard`);
        const dataSearch = await resSearch.json();
        assert("Search by 'keyboard' finds results", dataSearch.products.length > 0);
        assert(
            "Search results match name (case-insensitive)",
            dataSearch.products.every(p => p.name.toLowerCase().includes("keyboard"))
        );

        const resCat = await fetch(`${baseURL}?category=Electronics`);
        const dataCat = await resCat.json();
        assert("Category filter works", dataCat.products.length > 0);
        assert(
            "Category filter matches category",
            dataCat.products.every(p => p.category.toLowerCase() === "electronics")
        );

        const resCombined = await fetch(`${baseURL}?search=keyboard&category=Electronics`);
        const dataCombined = await resCombined.json();
        assert("Combined search & category works", dataCombined.products.length > 0);
        assert(
            "Combined matches both conditions",
            dataCombined.products.every(
                p => p.name.toLowerCase().includes("keyboard") && p.category.toLowerCase() === "electronics"
            )
        );

        const resAsc = await fetch(`${baseURL}?sort=price_asc`);
        const dataAsc = await resAsc.json();
        let isAsc = true;
        for (let i = 1; i < dataAsc.products.length; i++) {
            if (dataAsc.products[i].price < dataAsc.products[i - 1].price) isAsc = false;
        }
        assert("Bonus: sort=price_asc sorts in ascending price order", isAsc);

        const resDesc = await fetch(`${baseURL}?sort=price_desc`);
        const dataDesc = await resDesc.json();
        let isDesc = true;
        for (let i = 1; i < dataDesc.products.length; i++) {
            if (dataDesc.products[i].price > dataDesc.products[i - 1].price) isDesc = false;
        }
        assert("Bonus: sort=price_desc sorts in descending price order", isDesc);

        console.log(`\nTests Completed: ${passed} passed, ${failed} failed.`);
    } catch (err) {
        console.error("Test execution failed:", err);
    } finally {
        server.close();
        await mongoose.disconnect();
        process.exit(failed > 0 ? 1 : 0);
    }
}

runTests();
