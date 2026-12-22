# TravelGo – Technical Documentation

## 1. Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript (no framework) |
| Backend | Node.js, Express 5 |
| Database | MySQL 8, accessed with `mysql2/promise` (connection pool) |
| Security | `bcryptjs` for passwords, JWT (HS256) for login, written in `utils/jwt.js` with Node's `crypto` |
| Config | `dotenv` reads settings from `.env` |

## 2. Project structure

```
server.js            Express app: JSON, CORS, static Frontend, loads route files
db.js                MySQL connection pool (settings from .env)
middleware/auth.js   authenticate (valid token) and requireAdmin (role = admin)
routes/              one file per feature (see docs/API.md)
utils/
  jwt.js             sign and verify tokens
  dates.js           YYYY-MM-DD helpers, nights between dates, stay validation
  availability.js    SQL for overlapping reservations
  confirmationCode.js  unique booking codes
  create-admin.js    creates the admin account (npm run create-admin)
database/
  schema.sql         all tables
  seed.sql           sample hotels and rooms
  new_hotels.sql     3 extra hotels (Luxor, Aswan, Dahab)
  real_photos.sql    real photo links for hotels and rooms
Frontend/            the website (pages, scripts, styles)
docs/                SRS, API, diagrams, milestones, Scrum notes
```

## 3. How the server is built

- `server.js` creates the Express app, enables JSON and CORS, and serves the `Frontend/` folder as static files.
- Each feature has its own route file. `useRoutes(prefix, file)` mounts `routes/<file>.js` only if the file exists, so features could be merged one at a time without breaking the server.
- Unknown routes return `404`, and unexpected errors return `500` with a short message.

## 4. Authentication and authorization

1. `POST /login` checks the password with `bcrypt.compare`.
2. On success the server signs a JWT containing the user id and role, using `JWT_SECRET`, valid for `JWT_EXPIRES_HOURS` (default 24).
3. The browser stores the token in `localStorage` (`config.js` → `saveSession`) and sends it in the `Authorization: Bearer` header (`apiFetch`).
4. `authenticate` verifies the signature and expiry, loads the user from the database and sets `req.user`.
5. `requireAdmin` allows the request only when `req.user.role === "admin"`.
6. Logout (`clearSession`) removes the token from the browser.

## 5. Important business rules

| Rule | Where |
|---|---|
| Dates must be valid `YYYY-MM-DD`, check-out after check-in, not in the past | `utils/dates.js` |
| A room is booked if a non-cancelled reservation overlaps: `check_in < new_check_out AND check_out > new_check_in` | `utils/availability.js` |
| Price = price per night × nights, calculated on the server | `routes/bookings.js` |
| Cancelling sets `status = 'Cancelled'` and `cancelled_at`, never deletes | `routes/reservations.js` |
| Review only after a completed, non-cancelled stay; one per reservation; hotel rating = average | `routes/reviews.js` |
| Wishlist key is `(user_id, hotel_id)` | `database/schema.sql` |
| Admin routes use `authenticate` + `requireAdmin` for every request | `routes/admin.js` |

## 6. Security measures

- Passwords hashed with bcrypt.
- Parameterized SQL (`?` placeholders) everywhere, so user input is never pasted into SQL.
- Users can only read or change their own reservations, reviews and wishlist (`WHERE user_id = ?`).
- Secrets live in `.env`, which is listed in `.gitignore`.
- Input lengths and formats are validated before saving.

## 7. Database

Seven tables: `users`, `hotels`, `rooms`, `reservations`, `reviews`, `favorites`, `hotel_images`. See `docs/diagrams/erd.md` for columns and relationships.

## 8. Configuration (`.env`)

| Variable | Example | Meaning |
|---|---|---|
| `PORT` | `5000` | Port of the web server |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_USER` | `root` | MySQL user |
| `DB_PASSWORD` | `your_mysql_password` | MySQL password |
| `DB_NAME` | `travelgo` | Database name |
| `JWT_SECRET` | long random text | Key used to sign login tokens |
| `JWT_EXPIRES_HOURS` | `24` | How long a login lasts |
| `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` | | Used by `npm run create-admin` |

## 9. Scripts

| Command | What it does |
|---|---|
| `npm install` | Install the libraries from `package.json` |
| `npm start` | Start the server |
| `npm run dev` | Start and restart automatically on file changes |
| `npm run create-admin` | Create or update the admin account from `.env` |
| `npm test` | Run all tests (see `docs/TESTING.md`) |
| `npm run test:unit` | Run only the unit tests (no database needed) |
