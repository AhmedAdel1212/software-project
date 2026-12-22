// API tests: run the real server against a separate test database
// and check every feature through HTTP, like the website does.
//
// Needs a running MySQL server (settings from .env or environment variables).

const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const {
    createTestDatabase,
    dropTestDatabase,
    startServer,
    stopServer,
    api,
    newUser,
    daysFromToday
} = require("../helpers");

let db;
let server;
let alice;   // normal user
let bob;     // another normal user
let adminToken;

before(async () => {
    db = await createTestDatabase();
    server = await startServer();
    alice = await newUser("Alice Tester");
    bob = await newUser("Bob Tester");
    const adminLogin = await api("POST", "/login", {
        body: { email: "admin@example.test", password: "admin-test-123" }
    });
    adminToken = adminLogin.body.token;
});

after(async () => {
    stopServer(server);
    await dropTestDatabase(db);
});

// ------------------------------------------------------------
describe("Feature 2 - Authentication", () => {
    it("registers a new user", async () => {
        const res = await api("POST", "/register", {
            body: { name: "New Person", email: "new.person@example.test", password: "secret123" }
        });
        assert.equal(res.status, 201);
    });

    it("rejects a duplicate e-mail", async () => {
        const res = await api("POST", "/register", {
            body: { name: "Again", email: "new.person@example.test", password: "secret123" }
        });
        assert.equal(res.status, 409);
        assert.equal(res.body.message, "Email already exists");
    });

    it("rejects an invalid e-mail and a short password", async () => {
        const badEmail = await api("POST", "/register", {
            body: { name: "X", email: "not-an-email", password: "secret123" }
        });
        const shortPassword = await api("POST", "/register", {
            body: { name: "X", email: "x@example.test", password: "123" }
        });
        assert.equal(badEmail.status, 400);
        assert.equal(shortPassword.status, 400);
    });

    it("rejects missing fields", async () => {
        const res = await api("POST", "/register", { body: { email: "y@example.test" } });
        assert.equal(res.status, 400);
    });

    it("logs in and returns a token without the password", async () => {
        const res = await api("POST", "/login", {
            body: { email: "new.person@example.test", password: "secret123" }
        });
        assert.equal(res.status, 200);
        assert.ok(res.body.token);
        assert.equal(res.body.user.role, "user");
        assert.equal(res.body.user.password, undefined);
    });

    it("rejects a wrong password", async () => {
        const res = await api("POST", "/login", {
            body: { email: "new.person@example.test", password: "wrong-password" }
        });
        assert.equal(res.status, 401);
    });

    it("GET /me works only with a valid token", async () => {
        const ok = await api("GET", "/me", { token: alice.token });
        const noToken = await api("GET", "/me");
        const badToken = await api("GET", "/me", { token: alice.token + "x" });

        assert.equal(ok.status, 200);
        assert.equal(ok.body.user.name, "Alice Tester");
        assert.equal(noToken.status, 401);
        assert.equal(badToken.status, 401);
    });
});

// ------------------------------------------------------------
describe("Feature 5 - Search, filters and sorting", () => {
    it("lists all hotels with their lowest price", async () => {
        const res = await api("GET", "/hotels");
        assert.equal(res.status, 200);
        assert.equal(res.body.length, 5);
        const grandNile = res.body.find(h => h.name === "Grand Nile Hotel");
        assert.equal(Number(grandNile.min_price), 1500);
    });

    it("searches by city", async () => {
        const res = await api("GET", "/hotels?q=Cairo");
        assert.deepEqual(res.body.map(h => h.name), ["Grand Nile Hotel"]);
    });

    it("filters by number of guests and minimum rating", async () => {
        const guests = await api("GET", "/hotels?guests=5");
        const rating = await api("GET", "/hotels?min_rating=4.8");

        assert.deepEqual(guests.body.map(h => h.name), ["Sunrise Hotel"]);
        assert.deepEqual(rating.body.map(h => h.name).sort(), ["Four Seasons Hotel", "Grand Nile Hotel"]);
    });

    it("filters by price range", async () => {
        const res = await api("GET", "/hotels?max_price=1500");
        assert.deepEqual(res.body.map(h => h.name).sort(), ["Grand Nile Hotel", "Hilton Pyramids Golf"]);
    });

    it("sorts by price from low to high", async () => {
        const res = await api("GET", "/hotels?sort=price_asc");
        const prices = res.body.map(h => Number(h.min_price));
        assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
    });

    it("rejects filters that are not numbers", async () => {
        const res = await api("GET", "/hotels?min_price=abc");
        assert.equal(res.status, 400);
    });

    it("returns 404 for a hotel that does not exist", async () => {
        const res = await api("GET", "/hotels/9999");
        assert.equal(res.status, 404);
    });
});

// ------------------------------------------------------------
describe("Features 1 + 3 - Availability and booking", () => {
    const checkIn = daysFromToday(20);
    const checkOut = daysFromToday(23);

    it("shows the booking summary for a room", async () => {
        const res = await api("GET", "/rooms/2");
        assert.equal(res.status, 200);
        assert.equal(res.body.room_type, "Double Room");
        assert.equal(res.body.hotel_name, "Grand Nile Hotel");
    });

    it("needs login to book", async () => {
        const res = await api("POST", "/reservations", {
            body: { room_id: 3, check_in: checkIn, check_out: checkOut, guests: 2 }
        });
        assert.equal(res.status, 401);
    });

    it("books a room and calculates the price on the server", async () => {
        const res = await api("POST", "/reservations", {
            token: alice.token,
            body: { room_id: 3, check_in: checkIn, check_out: checkOut, guests: 2, total_price: 1 }
        });
        assert.equal(res.status, 201);
        assert.equal(res.body.nights, 3);
        assert.equal(res.body.totalPrice, 3 * 3500); // ignores the price sent by the browser
        assert.match(res.body.confirmationCode, /^TG-[A-Z0-9]{6}$/);
    });

    it("shows the room as booked for those dates", async () => {
        const res = await api("GET", `/hotels/1/rooms?check_in=${checkIn}&check_out=${checkOut}`);
        const suite = res.body.find(r => r.id === 3);
        const double = res.body.find(r => r.id === 2);
        assert.equal(Boolean(Number(suite.available)), false);
        assert.equal(Boolean(Number(double.available)), true);
    });

    it("prevents double booking on overlapping dates", async () => {
        const res = await api("POST", "/reservations", {
            token: bob.token,
            body: { room_id: 3, check_in: daysFromToday(22), check_out: daysFromToday(25), guests: 1 }
        });
        assert.equal(res.status, 409);
    });

    it("allows a booking that starts on the previous check-out day", async () => {
        const res = await api("POST", "/reservations", {
            token: bob.token,
            body: { room_id: 3, check_in: checkOut, check_out: daysFromToday(25), guests: 1 }
        });
        assert.equal(res.status, 201);
    });

    it("rejects past dates, reversed dates and too many guests", async () => {
        const past = await api("POST", "/reservations", {
            token: alice.token,
            body: { room_id: 2, check_in: daysFromToday(-3), check_out: daysFromToday(-1), guests: 1 }
        });
        const reversed = await api("POST", "/reservations", {
            token: alice.token,
            body: { room_id: 2, check_in: daysFromToday(30), check_out: daysFromToday(28), guests: 1 }
        });
        const tooMany = await api("POST", "/reservations", {
            token: alice.token,
            body: { room_id: 1, check_in: daysFromToday(30), check_out: daysFromToday(31), guests: 2 }
        });
        assert.equal(past.status, 400);
        assert.equal(reversed.status, 400);
        assert.equal(tooMany.status, 400);
    });

    it("returns 404 for a room that does not exist", async () => {
        const res = await api("POST", "/reservations", {
            token: alice.token,
            body: { room_id: 9999, check_in: daysFromToday(30), check_out: daysFromToday(31), guests: 1 }
        });
        assert.equal(res.status, 404);
    });
});

// ------------------------------------------------------------
describe("Features 4 + 7 - Booking history, cancellation and voucher", () => {
    let reservationId;

    before(async () => {
        const res = await api("POST", "/reservations", {
            token: alice.token,
            body: { room_id: 4, check_in: daysFromToday(40), check_out: daysFromToday(42), guests: 2 }
        });
        reservationId = res.body.reservationId;
    });

    it("lists only the user's own reservations", async () => {
        const mine = await api("GET", "/reservations/me", { token: alice.token });
        const bobs = await api("GET", "/reservations/me", { token: bob.token });

        assert.ok(mine.body.some(r => r.id === reservationId));
        assert.ok(!bobs.body.some(r => r.id === reservationId));
    });

    it("shows the voucher only to the owner", async () => {
        const owner = await api("GET", `/reservations/${reservationId}/voucher`, { token: alice.token });
        const other = await api("GET", `/reservations/${reservationId}/voucher`, { token: bob.token });

        assert.equal(owner.status, 200);
        assert.match(owner.body.confirmation_code, /^TG-/);
        assert.equal(owner.body.nights, 2);
        assert.equal(other.status, 404);
    });

    it("does not let another user cancel the reservation", async () => {
        const res = await api("PATCH", `/reservations/${reservationId}/cancel`, { token: bob.token });
        assert.equal(res.status, 404);
    });

    it("cancels the reservation and keeps it in history", async () => {
        const res = await api("PATCH", `/reservations/${reservationId}/cancel`, { token: alice.token });
        assert.equal(res.status, 200);

        const [[row]] = await db.query(
            "SELECT status, cancelled_at FROM reservations WHERE id = ?",
            [reservationId]
        );
        assert.equal(row.status, "Cancelled");
        assert.ok(row.cancelled_at);
    });

    it("rejects cancelling twice", async () => {
        const res = await api("PATCH", `/reservations/${reservationId}/cancel`, { token: alice.token });
        assert.equal(res.status, 400);
    });

    it("frees the room after cancellation", async () => {
        const res = await api("POST", "/reservations", {
            token: bob.token,
            body: { room_id: 4, check_in: daysFromToday(40), check_out: daysFromToday(42), guests: 1 }
        });
        assert.equal(res.status, 201);
    });
});

// ------------------------------------------------------------
describe("Feature 6 - Reviews and calculated rating", () => {
    let pastStayId;
    let futureStayId;

    before(async () => {
        // A completed stay cannot be booked through the API (past dates are blocked),
        // so it is added directly to the test database.
        const [result] = await db.query(
            `INSERT INTO reservations (user_id, room_id, check_in, check_out, guests, total_price, status)
             VALUES (?, 6, ?, ?, 1, 4000, 'Confirmed')`,
            [alice.user.id, daysFromToday(-10), daysFromToday(-8)]
        );
        pastStayId = result.insertId;

        const future = await api("POST", "/reservations", {
            token: alice.token,
            body: { room_id: 7, check_in: daysFromToday(50), check_out: daysFromToday(51), guests: 1 }
        });
        futureStayId = future.body.reservationId;
    });

    it("does not allow reviewing a stay that has not happened yet", async () => {
        const res = await api("POST", "/reviews", {
            token: alice.token,
            body: { reservation_id: futureStayId, rating: 5, comment: "Too early" }
        });
        assert.equal(res.status, 400);
    });

    it("rejects a rating outside 1-5", async () => {
        const res = await api("POST", "/reviews", {
            token: alice.token,
            body: { reservation_id: pastStayId, rating: 6 }
        });
        assert.equal(res.status, 400);
    });

    it("does not allow reviewing another user's stay", async () => {
        const res = await api("POST", "/reviews", {
            token: bob.token,
            body: { reservation_id: pastStayId, rating: 2 }
        });
        assert.equal(res.status, 404);
    });

    it("accepts a review for a completed stay and updates the hotel rating", async () => {
        const res = await api("POST", "/reviews", {
            token: alice.token,
            body: { reservation_id: pastStayId, rating: 4, comment: "Nice sea view" }
        });
        assert.equal(res.status, 201);

        const reviews = await api("GET", "/hotels/3/reviews");
        assert.equal(reviews.body.count, 1);
        assert.equal(reviews.body.average, 4);
        assert.equal(reviews.body.reviews[0].user_name, "Alice"); // first name only

        const hotel = await api("GET", "/hotels/3");
        assert.equal(Number(hotel.body.rating), 4);
    });

    it("allows only one review per stay", async () => {
        const res = await api("POST", "/reviews", {
            token: alice.token,
            body: { reservation_id: pastStayId, rating: 5 }
        });
        assert.equal(res.status, 409);
    });
});

// ------------------------------------------------------------
describe("Feature 8 - Hotel photos", () => {
    it("returns the gallery photos of a hotel", async () => {
        const res = await api("GET", "/hotels/1/images");
        assert.equal(res.status, 200);
        assert.ok(Array.isArray(res.body));
        assert.ok(res.body.length >= 3);
    });
});

// ------------------------------------------------------------
describe("Feature 9 - Wishlist", () => {
    it("needs login", async () => {
        const res = await api("GET", "/favorites");
        assert.equal(res.status, 401);
    });

    it("saves a hotel once, even if saved twice", async () => {
        const first = await api("POST", "/favorites", { token: alice.token, body: { hotel_id: 2 } });
        const second = await api("POST", "/favorites", { token: alice.token, body: { hotel_id: 2 } });
        const ids = await api("GET", "/favorites/ids", { token: alice.token });

        assert.equal(first.status, 201);
        assert.equal(second.status, 201);
        assert.deepEqual(ids.body, [2]);
    });

    it("keeps each user's wishlist private", async () => {
        const ids = await api("GET", "/favorites/ids", { token: bob.token });
        assert.deepEqual(ids.body, []);
    });

    it("returns 404 for a hotel that does not exist", async () => {
        const res = await api("POST", "/favorites", { token: alice.token, body: { hotel_id: 9999 } });
        assert.equal(res.status, 404);
    });

    it("removes a hotel from the wishlist", async () => {
        const res = await api("DELETE", "/favorites/2", { token: alice.token });
        const ids = await api("GET", "/favorites/ids", { token: alice.token });
        assert.equal(res.status, 200);
        assert.deepEqual(ids.body, []);
    });
});

// ------------------------------------------------------------
describe("Feature 10 - Admin dashboard", () => {
    it("blocks guests and normal users", async () => {
        const guest = await api("GET", "/admin/stats");
        const user = await api("GET", "/admin/stats", { token: alice.token });
        assert.equal(guest.status, 401);
        assert.equal(user.status, 403);
    });

    it("shows statistics to the admin", async () => {
        const res = await api("GET", "/admin/stats", { token: adminToken });
        assert.equal(res.status, 200);
        assert.equal(Number(res.body.totals?.hotels ?? res.body.hotels), 5);
    });

    it("adds, edits and deletes a hotel", async () => {
        const missing = await api("POST", "/admin/hotels", { token: adminToken, body: { city: "Luxor" } });
        assert.equal(missing.status, 400);

        const added = await api("POST", "/admin/hotels", {
            token: adminToken,
            body: { name: "Test Palace", city: "Luxor" }
        });
        assert.equal(added.status, 201);

        const edited = await api("PUT", `/admin/hotels/${added.body.id}`, {
            token: adminToken,
            body: { name: "Test Palace Renamed", city: "Luxor" }
        });
        assert.equal(edited.status, 200);

        const deleted = await api("DELETE", `/admin/hotels/${added.body.id}`, { token: adminToken });
        assert.equal(deleted.status, 200);

        const check = await api("GET", `/hotels/${added.body.id}`);
        assert.equal(check.status, 404);
    });

    it("lists all reservations", async () => {
        const res = await api("GET", "/admin/reservations", { token: adminToken });
        assert.equal(res.status, 200);
        assert.ok(res.body.length >= 4);
    });
});
