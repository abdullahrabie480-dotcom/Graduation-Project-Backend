const express = require("express");

const router = express.Router();

const reviewCode = require("../controllers/reviewController");
const verifyToken = require("../middleware/authMiddleware");

// Protected Code Review API
router.post("/review", verifyToken, reviewCode);

module.exports = router;