const express = require("express");
const verifyToken = require("../middleware/authMiddleware");

const {
    forgotPasswordLimiter,
    resendOTPLimiter
} = require("../middleware/passwordResetRateLimit");

const router = express.Router();



const {
    register,
    login,
    forgotPassword,
    verifyOTP,
    resendOTP,
    resetPassword
} = require("../controllers/authController");



// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Profile
router.get("/profile", verifyToken, (req, res) => {
    return res.status(200).json({
        message: "Access granted",
        user: req.user
    });
});

// Password Reset
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTPLimiter, resendOTP);
router.post("/reset-password", resetPassword);

module.exports = router;