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
const frontendURL = process.env.FRONTEND_URL;

app.use(cors({
    origin: frontendURL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

// API Routes
app.use("/api", reviewRoutes);
app.use("/api/auth", authRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Graduation Project Backend is Running!");
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});
