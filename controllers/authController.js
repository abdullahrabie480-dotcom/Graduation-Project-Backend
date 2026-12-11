const pool = require("../Database and Node.js/databaseconnect");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const sendOTPEmail = require("../utils_temp/emailService");

const {
    hashPassword,
    comparePassword
} = require("../utils_temp/passwordutils");

// ==================== REGISTER ====================

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body || {};

        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !username.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanUsername.length < 3 || cleanUsername.length > 30) {
            return res.status(400).json({
                message: "Username must be between 3 and 30 characters"
            });
        }

        if (
            cleanEmail.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        if ([...password].length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const existingUser = await pool.query(
            `SELECT id FROM users
             WHERE LOWER(TRIM(email)) = $1`,
            [cleanEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        const hashedPassword = await hashPassword(password);

        const result = await pool.query(
            `INSERT INTO users (username, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, username, email`,
            [cleanUsername, cleanEmail, hashedPassword]
        );

        return res.status(201).json({
            message: "User registered successfully",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Register Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// ==================== LOGIN ====================

const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const result = await pool.query(
            `SELECT id, username, email, password_hash
             FROM users
             WHERE LOWER(TRIM(email)) = $1`,
            [cleanEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const passwordMatch = await comparePassword(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured");
    return res.status(500).json({
        message: "Internal server configuration error"
    });
}
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// ==================== CREATE AND SEND OTP ====================

const createAndSendOTP = async (email) => {
    const cleanEmail = email.trim().toLowerCase();

    const userResult = await pool.query(
        `SELECT id FROM users
         WHERE LOWER(TRIM(email)) = $1`,
        [cleanEmail]
    );

    console.log("OTP account lookup:", {
        userFound: userResult.rows.length > 0
    });

    if (userResult.rows.length === 0) {
        return;
    }

    const userId = userResult.rows[0].id;

    const otp = String(crypto.randomInt(1000, 10000));

    const otpHash = crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");

    await pool.query(
        "DELETE FROM password_reset_otps WHERE user_id = $1",
        [userId]
    );

    await pool.query(
        `INSERT INTO password_reset_otps
         (user_id, otp_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '5 minutes')`,
        [userId, otpHash]
    );

    try {
        console.log("Attempting to send OTP email...");

        await sendOTPEmail(cleanEmail, otp);

        console.log("OTP email sent successfully.");

    } catch (error) {
        await pool.query(
            "DELETE FROM password_reset_otps WHERE user_id = $1",
            [userId]
        );

        console.error("OTP Email Delivery Failed:", error.message);

        throw error;
    }
};

// ==================== FORGOT PASSWORD ====================

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body || {};

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        await createAndSendOTP(email.trim().toLowerCase());

        return res.status(200).json({
            message: "If the email is registered, a verification code has been sent"
        });

    } catch (error) {
        console.error("Forgot Password Error:", error.message);

        return res.status(500).json({
            message: "Failed to send verification code"
        });
    }
};

// ==================== VERIFY OTP ====================

const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !email.trim() ||
            !/^\d{4}$/.test(otp)
        ) {
            return res.status(400).json({
                message: "Valid email and 4-digit OTP are required"
            });
        }

        const userResult = await pool.query(
            `SELECT id FROM users
             WHERE LOWER(TRIM(email)) = $1`,
            [email.trim().toLowerCase()]
        );

        if (userResult.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid or expired verification code"
            });
        }

        const userId = userResult.rows[0].id;
const otpResult = await pool.query(
    `SELECT
        id,
        otp_hash,
        expires_at,
        attempts,
        verified_at,
        (expires_at > NOW()) AS is_valid
     FROM password_reset_otps
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
);
   
        if (otpResult.rows.length === 0) {
            return res.status(400).json({
                message: "Invalid or expired verification code"
            });
        }

        const otpRecord = otpResult.rows[0];
if (
    otpRecord.verified_at ||
    !otpRecord.is_valid ||
    otpRecord.attempts >= 5
)
        
         {
            return res.status(400).json({
                message: "Invalid or expired verification code"
            });
        }

        const submittedHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        if (submittedHash !== otpRecord.otp_hash) {
            await pool.query(
                `UPDATE password_reset_otps
                 SET attempts = attempts + 1
                 WHERE id = $1`,
                [otpRecord.id]
            );

            return res.status(400).json({
                message: "Incorrect verification code"
            });
        }

        await pool.query(
            `UPDATE password_reset_otps
             SET verified_at = NOW()
             WHERE id = $1`,
            [otpRecord.id]
        );
        if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured");
    return res.status(500).json({
        message: "Internal server configuration error"
    });
}

        const resetToken = jwt.sign(
            {
                userId,
                purpose: "password-reset"
            },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        );

        return res.status(200).json({
            message: "OTP verified successfully",
            resetToken
        });

    } catch (error) {
        console.error("Verify OTP Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// ==================== RESEND OTP ====================

const resendOTP = async (req, res) => {
    try {
        const { email } = req.body || {};

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        await createAndSendOTP(email.trim().toLowerCase());

        return res.status(200).json({
            message: "If the email is registered, a new verification code has been sent"
        });

    } catch (error) {
        console.error("Resend OTP Error:", error.message);

        return res.status(500).json({
            message: "Failed to resend verification code"
        });
    }
};

// ==================== RESET PASSWORD ====================

const resetPassword = async (req, res) => {
    let client;

    try {
        const { resetToken, newPassword } = req.body || {};

        if (
            typeof resetToken !== "string" ||
            !resetToken.trim() ||
            typeof newPassword !== "string" ||
            !newPassword
        ) {
            return res.status(400).json({
                message: "Reset token and new password are required"
            });
        }

        if ([...newPassword].length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        let decoded;
if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured");
    return res.status(500).json({
        message: "Internal server configuration error"
    });
}
        try {
            decoded = jwt.verify(
                resetToken,
                process.env.JWT_SECRET
            );
        } catch (error) {
            return res.status(401).json({
                message: "Invalid or expired reset token"
            });
        }

        if (
            decoded.purpose !== "password-reset" ||
            !Number.isInteger(decoded.userId)
        ) {
            return res.status(401).json({
                message: "Invalid reset token"
            });
        }

        const hashedPassword = await hashPassword(newPassword);

        client = await pool.connect();

        await client.query("BEGIN");

        const otpResult = await client.query(
            `SELECT id
             FROM password_reset_otps
             WHERE user_id = $1
               AND verified_at IS NOT NULL
               AND expires_at > NOW()
             ORDER BY created_at DESC
             LIMIT 1
             FOR UPDATE`,
            [decoded.userId]
        );

        if (otpResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "Verification session has expired"
            });
        }

        const updateResult = await client.query(
            `UPDATE users
             SET password_hash = $1
             WHERE id = $2
             RETURNING id`,
            [hashedPassword, decoded.userId]
        );

        if (updateResult.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(400).json({
                message: "User account was not found"
            });
        }

        await client.query(
            "DELETE FROM password_reset_otps WHERE user_id = $1",
            [decoded.userId]
        );

        await client.query("COMMIT");

        return res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {
        if (client) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Rollback Error:", rollbackError.message);
            }
        }

        console.error("Reset Password Error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });

    } finally {
        if (client) {
            client.release();
        }
    }
};

// ==================== EXPORTS ====================

module.exports = {
    register,
    login,
    forgotPassword,
    verifyOTP,
    resendOTP,
    resetPassword
};