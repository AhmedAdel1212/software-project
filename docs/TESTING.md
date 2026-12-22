# Testing Report

## 1. How to run the tests

```
npm test            # all tests (needs MySQL running, settings from .env)
npm run test:unit   # only the unit tests (no database needed)
```

The tests use Node's built-in test runner (`node:test`), so no extra library is needed. Node.js 22 or newer is required.

The API tests create a **separate database** called `travelgo_test` (or the name in `TEST_DB_NAME`), load `database/schema.sql` and `database/seed.sql` into it, start the real server on port 5099, run the tests, and then delete the test database. The real `travelgo` database is never touched.

## 2. Test types

| Type | Folder | What it checks |
|---|---|---|
| Unit tests | `tests/unit/` | Helper functions on their own: dates, JWT tokens, confirmation codes |
| API (integration) tests | `tests/api/` | The real server and database working together through HTTP, like the website does |

## 3. Test cases

### Unit tests (18)

| File | Cases |
|---|---|
| `dates.test.js` | Valid and impossible dates, leap years, today's date, counting nights, stay validation (past dates, reversed dates, more than 30 nights) |
| `jwt.test.js` | Sign and verify, wrong secret, changed data, expired token, garbage tokens |
| `confirmationCode.test.js` | `TG-XXXXXX` format, retry when a code is taken, give up after 5 attempts, codes are unique |

### API tests (43)

| Feature | Cases |
|---|---|
| 2 – Authentication | Register; duplicate e-mail (409); invalid e-mail and short password (400); missing fields; login returns a token without the password; wrong password (401); `/me` with a valid, missing and changed token |
| 5 – Search and filters | List all hotels with lowest price; search by city; filter by guests, rating and price; sort by price; non-numeric filter (400); unknown hotel (404) |
| 1 + 3 – Availability and booking | Booking summary; login required; price calculated on the server (ignores the price sent by the browser); room shown as booked; overlapping booking blocked (409); back-to-back booking allowed; past dates, reversed dates and too many guests (400); unknown room (404) |
| 4 + 7 – History, cancellation, voucher | Users see only their own reservations; voucher only for the owner; another user cannot cancel; cancel keeps the row with status `Cancelled` and `cancelled_at`; cancelling twice (400); the room is free again after cancelling |
| 6 – Reviews | No review before the stay; rating outside 1–5 (400); no review of another user's stay (404); review updates the hotel's average rating; only one review per stay (409) |
| 8 – Photos | Hotel gallery returns the photos |
| 9 – Wishlist | Login required; saving twice keeps one entry; wishlists are private; unknown hotel (404); removing a hotel |
| 10 – Admin | Guests (401) and normal users (403) blocked; statistics; add, edit and delete a hotel; list all reservations |

## 4. Results

Run on Windows 11, Node.js 26, MySQL 8.0:

| | Tests | Passed | Failed |
|---|---|---|---|
| Unit | 18 | 18 | 0 |
| API | 43 | 43 | 0 |
| **Total** | **61** | **61** | **0** |

### Issue found while writing the tests
The first run found that registering an e-mail that already exists returns `409 Conflict`, while the API documentation said `400`. The code is correct (409 is the right status for a conflict), so `docs/API.md` was corrected.

## 5. Continuous integration

`.github/workflows/ci.yml` runs on every push and every pull request to `main`:
1. Starts a MySQL 8 database service.
2. Installs the packages with `npm ci`.
3. Checks the syntax of every server file.
4. Runs `npm test`.

The result appears as a green tick or red cross next to each commit and pull request on GitHub.

## 6. Manual checks

The full booking flow was also checked in the browser: log in, open a hotel, choose dates, see the live price (2,200 EGP × 3 nights = 6,600 EGP), confirm the booking and open the printable voucher with its confirmation code.
