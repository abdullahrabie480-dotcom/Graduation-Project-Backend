const express = require("express");
const verifyToken = require("../middleware/authMiddleware");
const router = express.Router();
console.log("Auth routes loaded");

const {
    register,
    login
} = require("../controllers/authController");


router.use((req, res, next) => {
    console.log("Request reached Auth Router:", req.method, req.originalUrl);
    next();
});
router.post("/register", register);
router.post("/login", login);
router.get("/profile", verifyToken, (req, res) => {
    return res.status(200).json({
        message: "Access granted",
        user: req.user
    });
});
module.exports = router;