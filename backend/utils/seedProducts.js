require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../models/product.model");

const sampleProducts = [
    {
        name: "Noise Cancelling Headphones",
        description: "Wireless over-ear headphones with active noise cancellation and 30-hour battery life.",
        price: 4999,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        stock: 25
    },
    {
        name: "Mechanical Keyboard",
        description: "RGB mechanical keyboard with tactile blue switches and custom aluminum frame.",
        price: 2999,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
        stock: 10
    },
    {
        name: "Wireless Ergonomic Mouse",
        description: "Precision laser tracking with dual Bluetooth and 2.4GHz USB receiver connection.",
        price: 1499,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80",
        stock: 18
    },
    {
        name: "Classic Denim Jacket",
        description: "Vintage washed authentic denim jacket with durable copper hardware and dual chest pockets.",
        price: 2499,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80",
        stock: 14
    },
    {
        name: "Cotton Casual Sneakers",
        description: "Lightweight breathable canvas shoes designed for daily comfort and street styling.",
        price: 1999,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=80",
        stock: 8
    },
    {
        name: "Atomic Habits by James Clear",
        description: "An easy and proven way to build good habits and break bad ones. Hardcover edition.",
        price: 599,
        category: "Books",
        image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
        stock: 35
    },
    {
        name: "Clean Code by Robert C. Martin",
        description: "A handbook of agile software craftsmanship. The essential guide for software developers.",
        price: 899,
        category: "Books",
        image: "https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&w=800&q=80",
        stock: 12
    },
    {
        name: "Minimalist Ceramic Coffee Mug",
        description: "Handcrafted matte ceramic 350ml mug with ergonomic handle and heat retention.",
        price: 499,
        category: "Home",
        image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
        stock: 22
    },
    {
        name: "Smart LED Desk Lamp",
        description: "Adjustable color temperature, touch control dimming, and built-in Qi wireless charging pad.",
        price: 1799,
        category: "Home",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
        stock: 0
    }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB for seeding...");

        const count = await Product.countDocuments();
        if (count === 0) {
            await Product.insertMany(sampleProducts);
            console.log(`Seeded ${sampleProducts.length} sample products successfully!`);
        } else {
            console.log(`Database already has ${count} products.`);
        }

        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err.message);
        process.exit(1);
    }
}

seedDatabase();
