// Feature 2 (Ahmed): JWT authentication tests
const { test } = require("node:test");
const assert = require("node:assert");
const { api, createUser, daysFromToday } = require("./helpers");

test("register rejects missing fields, bad email and short password", async () => {
    assert.strictEqual((await api("/register", { method: "POST", body: {} })).status, 400);
    assert.strictEqual((await api("/register", { method: "POST", body: { name: "A", email: "not-an-email", password: "secret123" } })).status, 400);
    assert.strictEqual((await api("/register", { method: "POST", body: { name: "A", email: "a@b.co", password: "123" } })).status, 400);
});

test("register refuses an email that is already used", async () => {
    const user = await createUser();
    const again = await api("/register", { method: "POST", body: { name: "Copy", email: user.email, password: "secret123" } });
    assert.strictEqual(again.status, 409);
});

test("login returns a token and the user's role", async () => {
    const user = await createUser();
    const login = await api("/login", { method: "POST", body: { email: user.email.toUpperCase(), password: user.password } });
    assert.strictEqual(login.status, 200);
    assert.ok(login.data.token.split(".").length === 3, "token has 3 parts");
    assert.strictEqual(login.data.user.role, "user");
});

test("login with a wrong password is refused", async () => {
    const user = await createUser();
    const login = await api("/login", { method: "POST", body: { email: user.email, password: "wrong-password" } });
    assert.strictEqual(login.status, 401);
});

test("GET /me needs a valid token", async () => {
    const user = await createUser();
    assert.strictEqual((await api("/me")).status, 401);

    const me = await api("/me", { token: user.token });
    assert.strictEqual(me.status, 200);
    assert.strictEqual(me.data.user.id, user.id);
});

test("a token that was changed by hand is refused", async () => {
    const user = await createUser();
    const [header, , signature] = user.token.split(".");
    const fakePayload = Buffer.from(JSON.stringify({ id: user.id, role: "admin", exp: 9999999999 })).toString("base64url");
    const me = await api("/me", { token: `${header}.${fakePayload}.${signature}` });
    assert.strictEqual(me.status, 401);
});

test("reservation routes need login", async () => {
    const booking = { room_id: 1, check_in: daysFromToday(10), check_out: daysFromToday(12), guests: 1 };
    assert.strictEqual((await api("/reservations", { method: "POST", body: booking })).status, 401);
    assert.strictEqual((await api("/reservations/me")).status, 401);
});

test("the old open endpoint /reservations/user/:id is gone", async () => {
    const user = await createUser();
    assert.strictEqual((await api(`/reservations/user/${user.id}`)).status, 404);
});
