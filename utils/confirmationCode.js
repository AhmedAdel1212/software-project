

const crypto = require("crypto");

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 characters

function makeCode() {
    const bytes = crypto.randomBytes(6);
    let code = "TG-";
    for (const byte of bytes) {
        code += ALPHABET[byte % ALPHABET.length];
    }
    return code;
}
async function generateUniqueCode(db) {
    for (let attempt = 0; attempt < 5; attempt++) {
        const code = makeCode();
        const [rows] = await db.query(
            "SELECT id FROM reservations WHERE confirmation_code = ?",
            [code]
        );
        if (rows.length === 0) return code;
    }
    throw new Error("Could not generate a unique confirmation code");
}

module.exports = { generateUniqueCode };
