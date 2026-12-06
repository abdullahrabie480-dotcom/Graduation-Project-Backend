const { hashPassword, comparePassword } = require("./passwordutils");

const testPassword = async () => {
    const password = "Test12345";

    const hashedPassword = await hashPassword(password);

    console.log("Hashed Password:", hashedPassword);

    const isMatch = await comparePassword(password, hashedPassword);

    console.log("Password Match:", isMatch);
};

testPassword();