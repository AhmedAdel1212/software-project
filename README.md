# TravelGo 🌍
### Hotel Booking & Price Comparison Platform

TravelGo is a web platform that helps users discover hotels, compare prices, and book their perfect stay.

**Tech stack:** HTML, CSS, JavaScript · Node.js + Express · MySQL (mysql2)

## 🚀 Features

| # | Feature | Owner |
|---|---|---|
| 1 | Room availability & double-booking prevention | Muhammed Majdi Bdair |
| 2 | JWT authentication & smart navbar | Ahmed Adel |
| 3 | Booking summary & live price calculator | Ahmed Adel |
| 4 | Cancellation with booking history | Omar Saad |
| 5 | Search filters & sorting | Mahmoud Hassaan |
| 6 | Guest reviews & calculated ratings | Mahmoud Hassaan |
| 7 | Booking confirmation & printable voucher | Muhammed Majdi Bdair |
| 8 | Hotel photos & room images | Basel Mostafa |
| 9 | Wishlist / saved hotels | Omar Saad |
| 10 | Admin dashboard | Basel Mostafa |

## ⚙️ Local setup

1. Install the packages:
   ```
   npm install
   ```
2. Create a file named `.env` in the project folder:
   ```
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=travelgo
   JWT_SECRET=any_long_random_text
   JWT_EXPIRES_HOURS=24
   ```
3. Create the database in MySQL Workbench: run `database/schema.sql`, then `database/seed.sql`.
4. Start the server:
   ```
   npm start
   ```
5. Open http://localhost:5000

## 📁 Project structure

```
server.js       Express server, loads each feature's route file
db.js           MySQL connection pool
routes/         API endpoints (one file per feature)
middleware/     login (JWT) checks
utils/          shared helpers (dates, tokens, ...)
database/       schema.sql and seed.sql
Frontend/       the website pages, scripts and styles
```

## 🌐 Live demo

Coming soon.

## 👥 Team Members

| Name | Student ID |
|---|---|
| Ahmed Adel | 231000741 |
| Omar Saad | 231000458 |
| Muhammed Majdi Bdair | 231000681 |
| Mahmoud Hassaan | 241001305 |
| Basel Mostafa | 231000878 |

---

**TravelGo – Find Your Stay. Compare. Travel.** ✈️
