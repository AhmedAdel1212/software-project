// Feature 3 (Ahmed): booking summary and live price tests
const { test } = require("node:test");
const assert = require("node:assert");
const { api, createUser, daysFromToday } = require("./helpers");

// Room 2 in the demo data: Grand Nile Hotel, Double Room, 2200 EGP, 2 guests
const ROOM_ID = 2;

function book(user, details) {
    return api("/reservations", {
        method: "POST",
        token: user.token,
        body: { room_id: ROOM_ID, guests: 2, ...details }
    });
}

test("GET /rooms/:id returns the room with its hotel", async () => {
    const room = await api(`/rooms/${ROOM_ID}`);
    assert.strictEqual(room.status, 200);
    assert.strictEqual(room.data.room_type, "Double Room");
    assert.strictEqual(room.data.hotel_name, "Grand Nile Hotel");
    assert.strictEqual(Number(room.data.price_per_night), 2200);
    assert.strictEqual(Number(room.data.capacity), 2);
});

test("GET /rooms/:id for a missing room is 404", async () => {
    assert.strictEqual((await api("/rooms/999999")).status, 404);
});

test("the server calculates the total: 3 nights x 2200 = 6600", async () => {
    const user = await createUser();
    const result = await book(user, { check_in: daysFromToday(40), check_out: daysFromToday(43) });
    assert.strictEqual(result.status, 201, JSON.stringify(result.data));
    assert.strictEqual(result.data.nights, 3);
    assert.strictEqual(Number(result.data.totalPrice), 6600);
});

test("a price sent by the page is ignored", async () => {
    const user = await createUser();
    const result = await book(user, { check_in: daysFromToday(50), check_out: daysFromToday(51), total_price: 1 });
    assert.strictEqual(result.status, 201);
    assert.strictEqual(Number(result.data.totalPrice), 2200);
});

test("past check-in dates are refused", async () => {
    const user = await createUser();
    const result = await book(user, { check_in: daysFromToday(-2), check_out: daysFromToday(1) });
    assert.strictEqual(result.status, 400);
    assert.match(result.data.message, /past/i);
});

test("check-out must be after check-in", async () => {
    const user = await createUser();
    const same = await book(user, { check_in: daysFromToday(20), check_out: daysFromToday(20) });
    const before = await book(user, { check_in: daysFromToday(20), check_out: daysFromToday(18) });
    assert.strictEqual(same.status, 400);
    assert.strictEqual(before.status, 400);
});

test("impossible dates and stays over 30 nights are refused", async () => {
    const user = await createUser();
    assert.strictEqual((await book(user, { check_in: "2027-02-30", check_out: "2027-03-02" })).status, 400);
    assert.strictEqual((await book(user, { check_in: daysFromToday(10), check_out: daysFromToday(41) })).status, 400);
});

test("more guests than the room fits is refused", async () => {
    const user = await createUser();
    const result = await book(user, { check_in: daysFromToday(60), check_out: daysFromToday(61), guests: 3 });
    assert.strictEqual(result.status, 400);
});

test("the booking appears in My Reservations with the right total", async () => {
    const user = await createUser();
    await book(user, { check_in: daysFromToday(70), check_out: daysFromToday(72) });
    const mine = await api("/reservations/me", { token: user.token });
    assert.strictEqual(mine.status, 200);
    assert.strictEqual(mine.data.length, 1);
    assert.strictEqual(Number(mine.data[0].total_price), 4400);
});
