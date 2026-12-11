const languageRegistry = require("../config/LanguageRegistry");
const sendCodeToAI = require("../Server/aiserver");
const generateDiff = require("../New and Old codes/diffGenerator");

const reviewCode = async (req, res) => {
    try {
        const {
            old_code: oldCode,
            new_code: newCode,
            language
        } = req.body || {};

        if (typeof oldCode !== "string" || !oldCode.trim()) {
            return res.status(400).json({
                message: "Valid old_code is required"
            });
        }

        if (typeof newCode !== "string" || !newCode.trim()) {
            return res.status(400).json({
                message: "Valid new_code is required"
            });
        }

        if (typeof language !== "string" || !language.trim()) {
            return res.status(400).json({
                message: "Valid language is required"
            });
        }

        const selectedLanguage =
            languageRegistry[language.trim().toLowerCase()];

        if (!selectedLanguage || !selectedLanguage.acceptedByApi) {
            return res.status(400).json({
                message: "Unsupported programming language"
            });
        }

        const codeDiff = generateDiff(oldCode, newCode);

        const aiRequestData = {
            old_code: oldCode,
            new_code: newCode,
            language: selectedLanguage.name
        };

        if (!process.env.AI_API_URL) {
            return res.status(503).json({
                message: "AI service is not configured"
            });
        }

        const aiResult = await sendCodeToAI(aiRequestData);

        if (
            !aiResult ||
            typeof aiResult !== "object" ||
            aiResult.status !== "success" ||
            !Array.isArray(aiResult.issues)
        ) {
            return res.status(502).json({
                message: "Invalid response from AI service"
            });
        }

        if (
            typeof aiResult.language !== "string" ||
            aiResult.language.toLowerCase() !==
                selectedLanguage.name.toLowerCase()
        ) {
            return res.status(502).json({
                message: "AI response language mismatch"
            });
        }

        const validIssues = aiResult.issues.every(issue =>
            issue &&
            typeof issue.category === "string" &&
            typeof issue.issue === "string" &&
            typeof issue.explanation === "string" &&
            typeof issue.recommendation === "string" &&
            typeof issue.fixed_code === "string"
        );

        if (!validIssues) {
            return res.status(502).json({
                message: "Invalid issue data from AI service"
            });
        }

        return res.status(200).json({
            language: selectedLanguage.name,
            message: "Code review completed successfully",
            code_diff: codeDiff,
            issues: aiResult.issues
        });

   } catch (error) {
        console.error("Code Review Error:", error.message);

        if (error.statusCode === 503) {
            return res.status(503).json({
                message: "AI service is currently unavailable"
            });
        }

        if (
            error.code === "ECONNREFUSED" ||
            error.code === "ETIMEDOUT" ||
            error.code === "ECONNABORTED" ||
            error.code === "ENOTFOUND" ||
            error.code === "EAI_AGAIN"
        ) {
            return res.status(503).json({
                message: "AI service is currently unavailable"
            });
        }

        if (error.response) {
            return res.status(502).json({
                message: "AI service returned an error",
                ai_status: error.response.status
            });
        }

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

module.exports = reviewCode;