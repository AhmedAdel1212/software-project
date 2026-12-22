# TravelGo API

Base URL (local): `http://localhost:5000`

All requests and responses use JSON. Errors return a status code and `{ "message": "..." }`.

**Auth column**
- — : public
- 🔒 : needs `Authorization: Bearer <token>` (from `POST /login`)
- 👑 : needs a token of a user with the role `admin`

---

## Authentication (Feature 2) · `routes/auth.js`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/register` | — | `name, email, password` | Create an account. Password at least 6 characters. `201` on success, `400` invalid input, `409` e-mail already exists. |
| POST | `/login` | — | `email, password` | Returns `{ token, user }`. `401` on wrong e-mail or password. |
| GET | `/me` | 🔒 | — | Returns the logged-in user `{ user }`. |

## Hotels, search and availability (Features 1 and 5) · `routes/hotels.js`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/hotels` and `/hotels/search` | — | List hotels with the lowest room price. |
| GET | `/hotels/:id` | — | One hotel. `404` if not found. |
| GET | `/hotels/:id/rooms` | — | Rooms of a hotel. With `check_in` and `check_out` it also says which rooms are booked for those dates. |

**Query parameters for `/hotels`**

| Parameter | Example | Meaning |
|---|---|---|
| `q` | `nile` | Search by hotel name or city |
| `city` | `Cairo` | City |
| `min_price`, `max_price` | `1000`, `3000` | Price per night range (EGP) |
| `min_rating` | `4` | Minimum rating |
| `guests` | `2` | Only hotels with a room for this many guests |
| `sort` | `price_asc`, `price_desc`, `rating_desc`, `name_asc` | Sort order |

Non-numeric filters return `400 Filters must be numbers`.

## Booking (Feature 3) · `routes/bookings.js`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| GET | `/rooms/:id` | — | — | Room with its hotel name, city and address, for the booking summary. `404` if not found. |
| POST | `/reservations` | 🔒 | `room_id, check_in, check_out, guests` | Book a room. The server checks the dates, the room capacity and overlapping bookings, and calculates the price. `201` created, `400` invalid, `409` room already booked. |

## My reservations (Feature 4) · `routes/reservations.js`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/reservations/me` | 🔒 | The user's reservations, grouped as upcoming, past and cancelled. |
| PATCH | `/reservations/:id/cancel` | 🔒 | Cancel the user's own reservation before check-in. The row is kept with status `Cancelled`. `404` not found, `400` already cancelled or too late. |

## Voucher (Feature 7) · `routes/vouchers.js`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/reservations/:id/voucher` | 🔒 | Full booking details and confirmation code for the printable voucher. Only the owner of the reservation. |

## Reviews (Feature 6) · `routes/reviews.js`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| GET | `/hotels/:id/reviews` | — | — | Reviews of a hotel. |
| POST | `/reviews` | 🔒 | `reservation_id, rating (1-5), comment` | Review a completed, non-cancelled stay. `201` created, `400` invalid or stay not completed, `404` reservation not found, `409` already reviewed. Updates the hotel's average rating. |

## Wishlist (Feature 9) · `routes/favorites.js`

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| GET | `/favorites` | 🔒 | — | Saved hotels with details. |
| GET | `/favorites/ids` | 🔒 | — | Only the ids of saved hotels (used to fill the hearts). |
| POST | `/favorites` | 🔒 | `hotel_id` | Save a hotel. Saving twice keeps one entry. |
| DELETE | `/favorites/:hotelId` | 🔒 | — | Remove a hotel from the wishlist. |

## Photos (Feature 8) · `routes/images.js`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/hotels/:id/images` | — | Gallery photos of a hotel, in display order. |

## Admin (Feature 10) · `routes/admin.js` · all routes 👑

All routes start with `/admin`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/stats` | Totals (users, hotels, rooms, bookings, cancelled, revenue, reviews) and per-hotel and per-city figures |
| GET | `/admin/reservations` | All reservations |
| PATCH | `/admin/reservations/:id/cancel` | Cancel any reservation |
| GET | `/admin/hotels` | Hotels with room, booking and photo counts |
| POST | `/admin/hotels` | Add a hotel |
| PUT | `/admin/hotels/:id` | Edit a hotel |
| DELETE | `/admin/hotels/:id` | Delete a hotel |
| POST | `/admin/rooms` | Add a room |
| PUT | `/admin/rooms/:id` | Edit a room |
| DELETE | `/admin/rooms/:id` | Delete a room |
| POST | `/admin/hotels/:id/images` | Add a photo (`image_url`, `caption`) |
| DELETE | `/admin/images/:id` | Delete a photo |
