const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const express = require("express");
const cors = require("cors");

const reviewRoutes = require("../routes/reviewRoutes");
const authRoutes = require("../routes/authroutes");

const app = express();

const frontendURL = process.env.FRONTEND_URL;

app.use(cors({
    origin: frontendURL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

app.use("/api", reviewRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("Graduation Project Backend is Running!");
});

module.exports = app;