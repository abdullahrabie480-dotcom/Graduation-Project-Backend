const bcrypt = require("bcrypt");

const hashPassword = async (password) => {
    if (typeof password !== "string" || !password) {
        throw new Error("Valid password is required");
    }

    const saltRounds = 12;

    return await bcrypt.hash(password, saltRounds);
};

const comparePassword = async (password, hashedPassword) => {
    if (
        typeof password !== "string" ||
        typeof hashedPassword !== "string" ||
        !password ||
        !hashedPassword
    ) {
        return false;
    }

    return await bcrypt.compare(password, hashedPassword);
};

module.exports = {
    hashPassword,
    comparePassword
};