const axios = require("axios");

const sendOTPEmail = async (email, otp) => {
    try {
        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof otp !== "string" ||
            !/^\d{4}$/.test(otp)
        ) {
            throw new Error("Invalid email or OTP");
        }

        const response = await axios.post(
            "https://api.resend.com/emails",
            {
                from: process.env.EMAIL_FROM || "onboarding@resend.dev",
                to: [email],
                subject: "Password Reset Verification Code",
                text: `Your password reset code is: ${otp}. This code expires in 5 minutes.`,
                html: `
                    <div style="font-family: Arial, sans-serif;">
                        <h2>Password Reset</h2>
                        <p>Your verification code is:</p>
                        <h1>${otp}</h1>
                        <p>This code expires in 5 minutes.</p>
                        <p>If you did not request this, please ignore this email.</p>
                    </div>
                `
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                    "Content-Type": "application/json"
                },
                timeout: 15000
            }
        );

        return response.data;

    } catch (error) {
        console.error("Email Service Error:", {
            message: error.message,
            status: error.response?.status,
            response: error.response?.data
        });

        throw new Error("Failed to send verification email");
    }
};

module.exports = sendOTPEmail;