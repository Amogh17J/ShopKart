const Razorpay = require("razorpay");

let razorpay = null;

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (keyId && keySecret) {
    try {
        razorpay = new Razorpay({
            key_id: keyId,
            key_secret: keySecret
        });
    } catch (err) {
        console.error("Failed to initialize Razorpay:", err.message);
    }
}

module.exports = razorpay;
