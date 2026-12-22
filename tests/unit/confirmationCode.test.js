// Unit tests for utils/confirmationCode.js, using a fake database
const test = require("node:test");
const assert = require("node:assert/strict");
const { generateUniqueCode } = require("../../utils/confirmationCode");

// A fake db.query that says "this code is already used" for the first N calls
function fakeDb(takenCalls) {
    let calls = 0;
    return {
        get calls() { return calls; },
        async query() {
            calls++;
            return [calls <= takenCalls ? [{ id: 1 }] : []];
        }
    };
}

test("code has the format TG-XXXXXX without confusing characters", async () => {
    const code = await generateUniqueCode(fakeDb(0));
    assert.match(code, /^TG-[A-HJ-NP-Z2-9]{6}$/);
});

test("tries again when a code is already used", async () => {
    const db = fakeDb(2);
    const code = await generateUniqueCode(db);
    assert.match(code, /^TG-/);
    assert.equal(db.calls, 3);
});

test("gives up after 5 attempts", async () => {
    await assert.rejects(generateUniqueCode(fakeDb(99)), /unique confirmation code/);
});

test("codes are different each time", async () => {
    const codes = new Set();
    for (let i = 0; i < 50; i++) codes.add(await generateUniqueCode(fakeDb(0)));
    assert.equal(codes.size, 50);
});
