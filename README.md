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
   Optional: `database/new_hotels.sql` (3 more hotels) and `database/real_photos.sql` (real photos).
4. Start the server:
   ```
   npm start
   ```
5. Open http://localhost:5000
6. Optional admin account: add `ADMIN_EMAIL`, `ADMIN_NAME` and `ADMIN_PASSWORD` to `.env`, then run `npm run create-admin`.

## 📁 Project structure

```
server.js       Express server, loads each feature's route file
db.js           MySQL connection pool
routes/         API endpoints (one file per feature)
middleware/     login (JWT) checks
utils/          shared helpers (dates, tokens, availability, confirmation codes)
database/       schema, seed data, extra hotels and photos
Frontend/       the website pages, scripts and styles
docs/           requirements, design diagrams, API, milestones, Scrum notes
```

## 📚 Documentation

| Document | Contents |
|---|---|
| [SRS](docs/SRS.md) | Software Requirements Specification |
| [Technical documentation](docs/TECHNICAL.md) | Architecture, security, business rules, configuration |
| [API](docs/API.md) | Every endpoint |
| [Use case diagram](docs/diagrams/use-case.md) | Actors and use cases |
| [Sequence diagrams](docs/diagrams/sequence.md) | Login, booking, cancellation, review |
| [Class diagram](docs/diagrams/class.md) | Entities and server modules |
| [Activity diagram](docs/diagrams/activity.md) | From search to voucher |
| [ERD](docs/diagrams/erd.md) | Database tables and relationships |
| [Architecture](docs/diagrams/architecture.md) | System and deployment view |
| [Backlog](docs/BACKLOG.md) | Product backlog |
| [Milestones](docs/MILESTONES.md) | Sprints and delivered pull requests |
| [Scrum notes](docs/scrum/README.md) | Meeting notes |
| [Deployment](docs/DEPLOYMENT.md) | How to put TravelGo online |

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
