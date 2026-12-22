# TravelGo 🌍
### Hotel Booking & Price Comparison Platform

TravelGo is a web platform that helps users discover hotels in Egypt, compare prices, and book their perfect stay. Guests can search and filter hotels, check room availability, book with a live price summary, manage or cancel reservations, save favorite hotels, leave reviews, and print a booking voucher. Admins manage hotels, rooms, images and reservations from a dashboard.

## 🌐 Live Demo

**👉 https://travelgo-gqhuhwf2hsdgh5fp.belgiumcentral-01.azurewebsites.net**

Hosted on **Microsoft Azure** (App Service + Azure Database for MySQL) through **Azure for Students**, part of the GitHub Student Developer Pack.

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Node.js, Express 5 |
| Database | MySQL 8 (`mysql2` connection pool) |
| Authentication | JWT, passwords hashed with `bcryptjs` |
| CI/CD | GitHub Actions |
| Hosting | Azure App Service + Azure Database for MySQL |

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

## 👥 Team

| Name | GitHub |
|---|---|
| Ahmed Adel (Team Leader) | [@AhmedAdel1212](https://github.com/AhmedAdel1212) |
| Omar Saad | [@OmarTomsd](https://github.com/OmarTomsd) |
| Mahmoud Hassaan | [@7oka6](https://github.com/7oka6) |
| Muhammed Majdi Bdair | [@Muhammedmajdii](https://github.com/Muhammedmajdii) |
| Basel Mostafa | [@baselmoustafabm123-create](https://github.com/baselmoustafabm123-create) |

## ⚙️ Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) 20 or newer
- [MySQL 8](https://dev.mysql.com/downloads/) (MySQL Workbench recommended)

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/AhmedAdel1212/software-project.git
   cd software-project
   ```

2. **Install the packages**
   ```bash
   npm install
   ```

3. **Create a `.env` file** in the project folder. It is git-ignored, so it is never committed.
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=travelgo
   JWT_SECRET=any_long_random_text
   JWT_EXPIRES_HOURS=24

   # Only needed for "npm run create-admin"
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=choose_a_password
   ADMIN_NAME=TravelGo Admin
   ```
   To generate a strong `JWT_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. **Create the database.** Run these files in this order in MySQL Workbench, or from the command line:
   ```bash
   mysql -u root -p < database/schema.sql
   mysql -u root -p travelgo < database/seed.sql
   mysql -u root -p travelgo < database/new_hotels.sql
   mysql -u root -p travelgo < database/real_photos.sql
   ```

5. **(Optional) Create an admin account** for the admin dashboard:
   ```bash
   npm run create-admin
   ```

6. **Start the server**
   ```bash
   npm start
   ```
   During development, `npm run dev` restarts the server automatically when files change.

7. Open **http://localhost:5000** in your browser.

## 📁 Project Structure

```
server.js        Express server; loads each feature's route file
db.js            MySQL connection pool
routes/          API endpoints (one file per feature)
middleware/      JWT login and admin checks
utils/           shared helpers (dates, tokens, availability, admin script)
database/        schema.sql, seed.sql and extra data scripts
Frontend/        website pages, scripts and styles
tests/           unit and API tests
docs/            requirements, diagrams, API, milestones, Scrum notes
.github/         CI/CD workflow
```

## 🔌 API Overview

| Method | Endpoint | Description | Login |
|---|---|---|---|
| POST | `/register` | Create an account | – |
| POST | `/login` | Log in and receive a JWT | – |
| GET | `/me` | Current user | User |
| GET | `/hotels` | List hotels | – |
| GET | `/hotels/search` | Search, filter and sort hotels | – |
| GET | `/hotels/:id` | Hotel details | – |
| GET | `/hotels/:id/rooms` | Rooms and availability | – |
| GET | `/hotels/:id/images` | Hotel and room photos | – |
| GET | `/hotels/:id/reviews` | Reviews and rating | – |
| POST | `/reviews` | Add a review | User |
| GET | `/rooms/:id` | Room details for the booking page | – |
| POST | `/reservations` | Book a room (live price, no double booking) | User |
| GET | `/reservations/me` | My bookings (upcoming, past, cancelled) | User |
| PATCH | `/reservations/:id/cancel` | Cancel a booking | User |
| GET | `/reservations/:id/voucher` | Printable booking voucher | User |
| GET, POST, DELETE | `/favorites` | Wishlist / saved hotels | User |
| GET, POST, PUT, PATCH, DELETE | `/admin/...` | Stats, hotels, rooms, images, reservations | Admin |

Full details: [docs/API.md](docs/API.md)

## 🧪 Tests

```bash
npm test            # all 61 tests (needs MySQL; uses a separate travelgo_test database)
npm run test:unit   # unit tests only, no database needed
```

## 🔄 CI/CD

The GitHub Actions workflow (`.github/workflows/ci.yml`) has two jobs:

1. **Test**: on every push and pull request, it starts a MySQL database, checks the code and runs all the tests.
2. **Deploy**: only on a push to `main`, and only if the tests passed, it deploys the app to Azure App Service.

The Azure publish profile is stored as the GitHub repository secret `AZURE_WEBAPP_PUBLISH_PROFILE`. The database password and JWT secret are Azure app settings. None of them are in the code.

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
| [Testing report](docs/TESTING.md) | Test cases and results |
| [Backlog](docs/BACKLOG.md) | Product backlog |
| [Milestones](docs/MILESTONES.md) | Sprints and delivered pull requests |
| [Scrum notes](docs/scrum/README.md) | Meeting notes |
| [Deployment](docs/DEPLOYMENT.md) | How to put TravelGo online |

## 🌿 Git Workflow

- Each feature is developed on its own branch (`feature/<feature-name>`).
- When a feature is finished, it is merged into `main` through a **Pull Request**.
- Commit messages describe the change, e.g. `feat(reservations): add cancelled tab`.
