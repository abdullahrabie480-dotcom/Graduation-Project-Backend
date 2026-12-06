const path = require("path");
require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const express = require("express");
const cors = require("cors");

const reviewRoutes = require("../routes/reviewRoutes");
const authRoutes = require("../routes/authRoutes");

const app = express();

// CORS Configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || "*"
}));

app.use(express.json());

// API Routes
app.use("/api", reviewRoutes);
app.use("/api/auth", authRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Graduation Project Backend is Running!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});