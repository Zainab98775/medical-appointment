const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { authMiddleware } = require("../middleware/authMiddleware");

/**
 * =========================
 * PUBLIC ROUTES
 * =========================
 */
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/doctor-login", authController.doctorLogin);
router.post("/admin-login", authController.adminLogin);

/**
 * =========================
 * PROTECTED ROUTES
 * =========================
 */
router.get("/me", authMiddleware, authController.getMe);
router.put("/update", authMiddleware, authController.updateUser);

module.exports = router;
