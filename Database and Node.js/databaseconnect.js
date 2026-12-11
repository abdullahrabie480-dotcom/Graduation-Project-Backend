const path = require("path");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const { Pool } = require("pg");

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
    ssl: {
        rejectUnauthorized: true
    }
});

pool.query("SELECT NOW()")
    .then(result => {
        console.log("Database connected successfully");
      console.log("Database connection verified successfully");
    })
    .catch(error => {
        console.error("Database connection failed:", error.message);
    });

module.exports = pool;