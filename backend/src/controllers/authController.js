const User = require("../models/User");
const Doctor = require("../models/Doctor");
const jwt = require("jsonwebtoken");
const { sendSuccess, sendError } = require("../utils/response");

/**
 * Generate JWT Token
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || "your_jwt_secret",
    { expiresIn: process.env.JWT_EXPIRE || "7d" }
  );
};

/**
 * =========================
 * REGISTER USER
 * =========================
 */
exports.register = async (req, res, next) => {
  //  console.log("🔥 REGISTER API HIT");
  try {
    const { name, email, phone, password, role } = req.body;
    console.log("📦 REQUEST BODY:", req.body);
    // Validate fields
    if (!name || !email || !phone || !password) {
      return sendError(res, "Please provide all required fields", 400);
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return sendError(res, "Email already registered", 400);
    }

    // Create user
    user = await User.create({
      name,
      email,
      phone: phone || "",
      password,
      role: (role === "admin") ? "patient" : (role || "patient"), // Block admin registration
    });


    // If doctor, create doctor profile
    if (user.role === "doctor") {
      try {
        await Doctor.create({
          user: user._id,
          specialization: "General",
          isApproved: true,
        });
      } catch (err) {
        console.error("Doctor profile creation failed:", err.message);
      }
    }

    const token = generateToken(user);

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };

    return sendSuccess(
      res,
      { user: userResponse, token },
      "User registered successfully",
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * LOGIN USER
 * =========================
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;




    if (!email || !password) {
      return sendError(res, "Please provide email and password", 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    console.log("Found user:", user);
    if (!user) {
      return sendError(res, "Invalid credentials", 401);
    }

    const isMatch = await user.matchPassword(password);
    console.log("Password match:", isMatch);
    if (!isMatch) {
      return sendError(res, "Invalid credentials", 401);
    }

    if (!user.isActive) {
      return sendError(res, "User account is inactive", 403);
    }

    // ✅ Patient-only check
    if (user.role !== "patient") {
      return sendError(res, "You are not a patient. Please use doctor login.", 403);
    }

    const token = generateToken(user);

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
    };

    return sendSuccess(
      res,
      { user: userResponse, token },
      "Patient logged in successfully"
    );
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * DOCTOR LOGIN
 * =========================
 */
exports.doctorLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, "Please provide email and password", 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user) {
      return sendError(res, "Invalid credentials", 401);
    }

    if (user.role !== "doctor") {
      return sendError(res, "User is not a doctor", 403);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return sendError(res, "Invalid credentials", 401);
    }

    if (!user.isActive) {
      return sendError(res, "User account is inactive", 403);
    }

    const doctor = await Doctor.findOne({ user: user._id });
    if (!doctor) {
      return sendError(res, "Doctor profile not found", 404);
    }

    if (!doctor.isApproved) {
      return sendError(res, "Doctor account pending approval", 403);
    }

    const token = generateToken(user);

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
    };

    return sendSuccess(
      res,
      { user: userResponse, token },
      "Doctor logged in successfully"
    );
  } catch (error) {
    next(error);
  }
};
/**
 * =========================
 * ADMIN LOGIN
 * =========================
 */
exports.adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, "Please provide email and password", 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user) {
      return sendError(res, "Invalid credentials", 401);
    }

    if (user.role !== "admin") {
      return sendError(res, "Unauthorized. Admin access only.", 403);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return sendError(res, "Invalid credentials", 401);
    }

    const token = generateToken(user);

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    return sendSuccess(
      res,
      { user: userResponse, token },
      "Admin logged in successfully"
    );
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * GET CURRENT USER
 * =========================
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return sendError(res, "User not found", 404);
    }

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
    };

    return sendSuccess(res, { user: userResponse }, "User retrieved successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * =========================
 * UPDATE USER
 * =========================
 */
exports.updateUser = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (avatar) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(req.user.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return sendError(res, "User not found", 404);
    }

    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
    };

    return sendSuccess(
      res,
      { user: userResponse },
      "User updated successfully"
    );
  } catch (error) {
    next(error);
  }
};
