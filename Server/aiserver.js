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
                timeout: 30000,
                headers: {
                    "Content-Type": "application/json"
                }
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

        if (
            error.code === "ECONNREFUSED" ||
            error.code === "ETIMEDOUT" ||
            error.code === "ECONNABORTED" ||
            error.code === "ENOTFOUND" ||
            error.code === "EAI_AGAIN" ||
            (error.response && error.response.status >= 500)
        ) {
            const serviceError = new Error(
                "AI service is currently unavailable"
            );
            serviceError.statusCode = 503;
            throw serviceError;
        }

        throw error;
    }
};

module.exports = sendCodeToAI;