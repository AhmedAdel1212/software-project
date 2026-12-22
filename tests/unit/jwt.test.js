// Unit tests for utils/jwt.js (no database needed)
const test = require("node:test");
const assert = require("node:assert/strict");
const { sign, verify } = require("../../utils/jwt");

const SECRET = "unit-test-secret";

test("a signed token can be verified and keeps its data", () => {
    const token = sign({ id: 7, role: "user" }, SECRET, 3600);
    const payload = verify(token, SECRET);

    assert.equal(token.split(".").length, 3);
    assert.equal(payload.id, 7);
    assert.equal(payload.role, "user");
    assert.ok(payload.exp > payload.iat);
});

test("a token signed with another secret is rejected", () => {
    const token = sign({ id: 7 }, "other-secret", 3600);
    assert.equal(verify(token, SECRET), null);
});

test("a token whose data was changed is rejected", () => {
    const token = sign({ id: 7, role: "user" }, SECRET, 3600);
    const [header, , signature] = token.split(".");
    const fakeBody = Buffer.from(JSON.stringify({ id: 1, role: "admin", exp: 9999999999 }))
        .toString("base64url");

    assert.equal(verify(`${header}.${fakeBody}.${signature}`, SECRET), null);
});

test("an expired token is rejected", () => {
    const token = sign({ id: 7 }, SECRET, -10);
    assert.equal(verify(token, SECRET), null);
});

test("garbage tokens are rejected", () => {
    assert.equal(verify("not-a-token", SECRET), null);
    assert.equal(verify("a.b.c", SECRET), null);
    assert.equal(verify("", SECRET), null);
});
