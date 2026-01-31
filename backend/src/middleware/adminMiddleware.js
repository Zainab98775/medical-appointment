const { sendError } = require("../utils/response");

/**
 * Middleware to restrict access to admins only
 */
const adminMiddleware = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        next();
    } else {
        return sendError(res, "Access denied. Admin privileges required.", 403);
    }
};

module.exports = { adminMiddleware };
