const axios = require("axios");

const sendCodeToAI = async (data) => {
    try {
        if (!process.env.AI_API_URL) {
            throw new Error("AI_API_URL is not configured");
        }

        const response = await axios.post(
            process.env.AI_API_URL,
            data,
            {
                timeout: 30000
            }
        );

        return response.data;

    } catch (error) {
        console.error("AI Service Error:", {
            message: error.message,
            code: error.code,
            status: error.response?.status,
            response: error.response?.data
        });

        if (error.code === "ECONNABORTED") {
            error.message = "AI service request timed out";
        }

        throw error;
    }
};

module.exports = sendCodeToAI;