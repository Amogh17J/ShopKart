const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized. Token missing."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        if (!req.user.id && req.user._id) {
            req.user.id = req.user._id;
        }
        if (!req.user._id && req.user.id) {
            req.user._id = req.user.id;
        }
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized. Invalid or expired token."
        });
    }
};

module.exports = verifyToken;