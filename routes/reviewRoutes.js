const express = require("express");

const router = express.Router();

const reviewCode = require("../controllers/reviewController");

// POST API لمراجعة الكود
router.post("/review", reviewCode);

module.exports = router;