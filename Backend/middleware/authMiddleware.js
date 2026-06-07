const jwt = require('jsonwebtoken');

// Interceptor to verify if a user session is globally logged in
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Splits "Bearer <token>"

    if (!token) {
        return res.status(401).json({ message: "Access Denied: Missing session token" });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
        req.user = verified; // Appends token payload (userId and role) to request context
        next();
    } catch (err) {
        res.status(403).json({ message: "Invalid or expired authorization token" });
    }
};

// Guard middleware to isolate features strictly to Administrator clearance
const authorizeAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: "Forbidden Access: Requires Administrative Clearance" });
    }
    next();
};

module.exports = { verifyToken, authorizeAdmin };