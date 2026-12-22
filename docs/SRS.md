# Software Requirements Specification (SRS)

**Project:** TravelGo – Hotel Booking & Price Comparison Platform
**Version:** 2.0 (Phase 2)
**Team:** Ahmed Adel (Team Leader), Omar Saad, Muhammed Majdi Bdair, Mahmoud Hassaan, Basel Mostafa

---

## 1. Introduction

### 1.1 Purpose
This document describes the functional and non-functional requirements of TravelGo, a web application that lets users search hotels, compare rooms and prices, book stays, and manage their reservations. It is the reference for development, testing and evaluation of the project.

### 1.2 Scope
TravelGo is a web application with:
- a **frontend** written in HTML, CSS and JavaScript (folder `Frontend/`),
- a **REST API** written in Node.js with Express (`server.js`, `routes/`),
- a **MySQL** database (`database/schema.sql`).

The system covers hotel search and filtering, room availability, booking, booking history and cancellation, confirmation vouchers, guest reviews, a wishlist, hotel photos and an admin dashboard.

Out of scope: online payment, e-mail notifications, and integration with external booking providers.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Guest | A visitor who is not logged in |
| User | A registered and logged-in customer |
| Admin | A user with the role `admin` who manages the system |
| JWT | JSON Web Token, used to prove that a user is logged in |
| Reservation | A booking of one room for a date range |
| Stay | The nights between check-in and check-out |

### 1.4 References
- `docs/API.md`: API endpoints
- `docs/TECHNICAL.md`: technical documentation
- `docs/diagrams/`: UML, ERD and architecture diagrams

---

## 2. Overall Description

### 2.1 Product perspective
TravelGo is a stand-alone web system. The browser loads the pages from the Express server, and the pages call the same server's REST API, which reads and writes the MySQL database.

### 2.2 User classes

| User class | Description | Main goals |
|---|---|---|
| Guest | Not logged in | Browse and search hotels, view hotel details, register, log in |
| User | Logged-in customer | Book rooms, view and cancel reservations, print vouchers, write reviews, save hotels to a wishlist |
| Admin | Staff member | Manage hotels, rooms and photos, view all reservations, view statistics |

### 2.3 Operating environment
- Any modern web browser (Chrome, Edge, Firefox).
- Server: Node.js with Express 5.
- Database: MySQL 8.

### 2.4 Constraints
- Plain HTML, CSS and JavaScript on the frontend (no framework).
- Secrets (database password, JWT secret) are read from environment variables (`.env`) and are never stored in the code.
- Dates are stored and compared as `YYYY-MM-DD`.

### 2.5 Assumptions
- Prices are in Egyptian pounds (EGP).
- One reservation books exactly one room.
- Hotel photos may be loaded from the internet (Unsplash).

---

## 3. Functional Requirements

### FR-1 Authentication & smart navbar (Feature 2)
| ID | Requirement |
|---|---|
| FR-1.1 | A guest can register with name, e-mail and password. |
| FR-1.2 | The system rejects an invalid e-mail, a password shorter than 6 characters and an e-mail that is already registered. |
| FR-1.3 | Passwords are stored hashed with bcrypt. |
| FR-1.4 | A user can log in with e-mail and password and receives a JWT that expires after a configurable number of hours (default 24). |
| FR-1.5 | Protected API routes accept only requests with a valid token. |
| FR-1.6 | The navbar shows the user's name and a Logout button when logged in, and an Admin link for admins. |
| FR-1.7 | Logout removes the token from the browser. |

### FR-2 Room availability & double-booking prevention (Feature 1)
| ID | Requirement |
|---|---|
| FR-2.1 | A user can choose check-in and check-out dates on the hotel details page. |
| FR-2.2 | The system shows each room as available or booked for the chosen dates. |
| FR-2.3 | A room cannot be booked for dates that overlap an existing, non-cancelled reservation. |

### FR-3 Booking summary & live price (Feature 3)
| ID | Requirement |
|---|---|
| FR-3.1 | The booking page shows the hotel, room, dates and number of guests. |
| FR-3.2 | The total price is calculated as price per night × number of nights and updates when the dates change. |
| FR-3.3 | Past dates and check-out dates before check-in are rejected. |
| FR-3.4 | The final price is calculated by the server, not trusted from the browser. |

### FR-4 Cancellation with booking history (Feature 4)
| ID | Requirement |
|---|---|
| FR-4.1 | A user can see their reservations in Upcoming, Past and Cancelled tabs. |
| FR-4.2 | A user can cancel an upcoming reservation before the check-in day. |
| FR-4.3 | Cancelling keeps the reservation with status `Cancelled` and the cancellation time; it is never deleted. |
| FR-4.4 | A user can only see and cancel their own reservations. |

### FR-5 Search filters & sorting (Feature 5)
| ID | Requirement |
|---|---|
| FR-5.1 | Users can search hotels by name or city. |
| FR-5.2 | Users can filter by minimum and maximum price, minimum rating and number of guests. |
| FR-5.3 | Users can sort results by price, rating or name. |
| FR-5.4 | Invalid filter values are rejected with a clear message. |

### FR-6 Guest reviews & calculated ratings (Feature 6)
| ID | Requirement |
|---|---|
| FR-6.1 | A user can rate a hotel from 1 to 5 and write a comment (max 1000 characters). |
| FR-6.2 | A review is allowed only for the user's own completed, non-cancelled stay. |
| FR-6.3 | Only one review is allowed per reservation. |
| FR-6.4 | The hotel rating is recalculated as the average of its reviews. |
| FR-6.5 | Reviews are shown on the hotel details page. |

### FR-7 Booking confirmation & printable voucher (Feature 7)
| ID | Requirement |
|---|---|
| FR-7.1 | Each reservation gets a unique confirmation code. |
| FR-7.2 | The confirmation page shows all booking details. |
| FR-7.3 | The voucher can be printed with a print-friendly layout. |
| FR-7.4 | Only the user who made the reservation can open its voucher. |

### FR-8 Hotel photos & room images (Feature 8)
| ID | Requirement |
|---|---|
| FR-8.1 | Each hotel and room can have a cover image. |
| FR-8.2 | The hotel details page shows a photo gallery with a full-size viewer. |
| FR-8.3 | A placeholder is shown when an image cannot be loaded. |

### FR-9 Wishlist (Feature 9)
| ID | Requirement |
|---|---|
| FR-9.1 | A logged-in user can save and remove hotels with a heart button. |
| FR-9.2 | The wishlist page lists the saved hotels. |
| FR-9.3 | Saving the same hotel twice keeps one entry. |
| FR-9.4 | Each user sees only their own wishlist. |

### FR-10 Admin dashboard (Feature 10)
| ID | Requirement |
|---|---|
| FR-10.1 | Only users with the role `admin` can open the dashboard and the admin API. |
| FR-10.2 | The admin can add, edit and delete hotels and rooms. |
| FR-10.3 | The admin can add and delete hotel photos. |
| FR-10.4 | The admin can view all reservations and cancel one. |
| FR-10.5 | The dashboard shows statistics such as users, reservations and revenue. |

---

## 4. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Security | Passwords are hashed with bcrypt; plain passwords are never stored. |
| NFR-2 | Security | Protected routes require a valid, unexpired JWT; admin routes also require the `admin` role. |
| NFR-3 | Security | All SQL queries use parameters (`?`) to prevent SQL injection. |
| NFR-4 | Security | Secrets are read from environment variables and `.env` is excluded from Git. |
| NFR-5 | Data integrity | Foreign keys link users, hotels, rooms, reservations, reviews and favorites; overlapping bookings are blocked. |
| NFR-6 | Usability | Pages work in modern browsers and show clear error messages. |
| NFR-7 | Performance | Typical pages and API calls respond within 2 seconds on a normal connection. |
| NFR-8 | Maintainability | Each feature has its own route file; shared helpers live in `utils/` and `middleware/`. |
| NFR-9 | Portability | The app runs anywhere Node.js and MySQL are available; settings come from `.env`. |

---

## 5. External Interfaces

- **User interface:** HTML pages in `Frontend/` (home, hotels, hotel details, booking, reservations, confirmation, wishlist, login, register, admin).
- **API:** JSON over HTTP, documented in `docs/API.md`.
- **Database:** MySQL tables `users`, `hotels`, `rooms`, `reservations`, `reviews`, `favorites`, `hotel_images` (see `docs/diagrams/erd.md`).
