const languageRegistry = require("../config/languageRegistry");
const sendCodeToAI = require("../Server/aiserver");
const generateDiff = require("../New and Old codes/diffGenerator");

const reviewCode = async (req, res) => {
    try {
        const {
            old_code: oldCode,
            new_code: newCode,
            language
        } = req.body || {};

        // Validate old code
        if (oldCode === undefined || oldCode === null) {
            return res.status(400).json({
                message: "Old code is required"
            });
        }

        if (typeof oldCode !== "string") {
            return res.status(400).json({
                message: "Old code must be a string"
            });
        }

        if (!oldCode.trim()) {
            return res.status(400).json({
                message: "Old code cannot be empty"
            });
        }

        // Validate new code
        if (newCode === undefined || newCode === null) {
            return res.status(400).json({
                message: "New code is required"
            });
        }

        if (typeof newCode !== "string") {
            return res.status(400).json({
                message: "New code must be a string"
            });
        }

        if (!newCode.trim()) {
            return res.status(400).json({
                message: "New code cannot be empty"
            });
        }

        // Validate language
        if (language === undefined || language === null || language === "") {
            return res.status(400).json({
                message: "Language is required"
            });
        }

        if (typeof language !== "string") {
            return res.status(400).json({
                message: "Language must be a string"
            });
        }

        if (!language.trim()) {
            return res.status(400).json({
                message: "Language cannot be empty"
            });
        }

        // Check supported language
        const selectedLanguage =
            languageRegistry[language.trim().toLowerCase()];

        if (!selectedLanguage || !selectedLanguage.acceptedByApi) {
            return res.status(400).json({
                message: "Unsupported programming language"
            });
        }

        // Generate code difference
        const codeDiff = generateDiff(oldCode, newCode);

        // Prepare AI request data
        const aiRequestData = {
            old_code: oldCode,
            new_code: newCode,
            language: selectedLanguage.name
        };

        // Call AI service when URL is configured
        const aiResult = process.env.AI_API_URL
            ? await sendCodeToAI(aiRequestData)
            : null;

        // Validate AI result and prepare issues
        let issues;

        if (aiResult) {
            if (!Array.isArray(aiResult.issues)) {
                return res.status(502).json({
                    message: "Invalid response from AI service"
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

            issues = aiResult.issues;

        } else {
            // Temporary Mock Response
            issues = [
                {
                    category: "Bug-Related",
                    issue: "Undefined Variable",
                    explanation: "The variable x is not defined",
                    recommendation: "Define x before using it",
                    fixed_code: "x = 10\nprint(x)"
                },
                {
                    category: "Code Quality",
                    issue: "Unused Variable",
                    explanation: "The variable y is declared but never used",
                    recommendation: "Remove the unused variable",
                    fixed_code: "print(x)"
                }
            ];
        }

        // Send response
        return res.status(200).json({
            language: language.trim().toUpperCase(),
            message: "Code review completed successfully",
            code_diff: codeDiff,
            issues: issues
        });

    } catch (error) {
        console.error("Code Review Error:", error.message);

        // Connection errors and timeout
        if (
            error.code === "ECONNREFUSED" ||
            error.code === "ETIMEDOUT" ||
            error.code === "ECONNABORTED"
        ) {
            return res.status(503).json({
                message: "AI service is currently unavailable"
            });
        }

        // HTTP errors returned by AI service
        if (error.response) {
            return res.status(502).json({
                message: "AI service returned an error",
                ai_status: error.response.status
            });
        }

        // Other internal server errors
        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

module.exports = reviewCode;