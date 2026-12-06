const { diffLines, createTwoFilesPatch } = require("diff");
const generateDiff = (oldCode, newCode) => {

    const patch = createTwoFilesPatch(
        "oldCode",
        "newCode",
        oldCode,
        newCode
    );

    return patch;
};


module.exports = generateDiff;
