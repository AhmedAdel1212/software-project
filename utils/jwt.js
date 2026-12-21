// Owner: Ahmed Adel Eshak - Feature 2 (Token-Based Authentication)
//
// A small, standard JSON Web Token (JWT) implementation using the
// HS256 algorithm and Node's built-in "crypto" module (no extra library).
//
// A token looks like:  header.payload.signature
//   header    = {"alg":"HS256","typ":"JWT"}            (base64url)
//   payload   = {"id":1,"role":"user","exp":...}       (base64url)
//   signature = HMAC-SHA256(header + "." + payload, JWT_SECRET)
//
// Anyone can READ a token, but nobody can CHANGE it without knowing
// JWT_SECRET, because the signature would no longer match.

const crypto = require("crypto");

function toBase64Url(text) {
    return Buffer.from(text).toString("base64url");
}

function createSignature(data, secret) {
    return crypto.createHmac("sha256", secret).update(data).digest("base64url");
}

// Create a token that expires after "expiresInSeconds"
function sign(payload, secret, expiresInSeconds) {
    const now = Math.floor(Date.now() / 1000);

    const header = { alg: "HS256", typ: "JWT" };
    const body = { ...payload, iat: now, exp: now + expiresInSeconds };

    const data = toBase64Url(JSON.stringify(header)) + "." + toBase64Url(JSON.stringify(body));
    return data + "." + createSignature(data, secret);
}

// Returns the payload if the token is valid and not expired, otherwise null
function verify(token, secret) {
    const parts = String(token || "").split(".");
    if (parts.length !== 3) return null;

    const [headerPart, payloadPart, signaturePart] = parts;

    // 1. Check the signature (timingSafeEqual avoids timing attacks)
    const expected = Buffer.from(createSignature(headerPart + "." + payloadPart, secret));
    const received = Buffer.from(signaturePart);
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
        return null;
    }

    // 2. Read the header and payload
    let header;
    let payload;
    try {
        header = JSON.parse(Buffer.from(headerPart, "base64url").toString());
        payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString());
    } catch (err) {
        return null;
    }

    // 3. Only accept our algorithm, and reject expired tokens
    if (header.alg !== "HS256") return null;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;

    return payload;
}

module.exports = { sign, verify };
