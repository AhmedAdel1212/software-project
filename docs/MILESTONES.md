# Milestones

Dates and pull requests below are taken from the GitHub history of this repository.

## Sprint 1 – Phase 1: Basic website (30 Nov – 1 Dec 2026)

| Pull request | Author | Work |
|---|---|---|
| #1 | Omar Saad | Login form |
| #2 | Ahmed Adel | Home page search |
| #3 | Muhammed Majdi Bdair | Reservations page |

**Result:** login and registration, hotel listing and search, reservations page, first Express server.

## Sprint 2 – Phase 2: Ten features (18 – 22 Dec 2026)

| Pull request | Author | Work |
|---|---|---|
| #13 | Ahmed Adel | Project structure, connection pool, database schema and seed |
| #14 | Ahmed Adel | Feature 2: JWT authentication and smart navbar |
| #15 | Muhammed Majdi Bdair | Feature 1: Room availability and double-booking prevention |
| #16 | Muhammed Majdi Bdair | Feature 7: Booking confirmation and printable voucher |
| #17 | Basel Mostafa | Feature 8: Hotel photos and room images |
| #18 | Basel Mostafa | Feature 10: Admin dashboard |
| #9, #19, #20 | Mahmoud Hassaan | Hotel filtering, Feature 6: Reviews, Feature 5: Search filters and sorting |
| #21 | Omar Saad | Feature 4: Cancellation with booking history |
| #22 | Omar Saad | Feature 9: Wishlist |

**Result:** every member delivered two features through their own branches and pull requests.

## Sprint 3 – Testing, documentation and deployment (from 22 Dec 2026)

| Task | Owner | Status |
|---|---|---|
| Documentation: SRS, diagrams, technical and API docs, milestones | Ahmed Adel | Done (#23) |
| Feature 3: Booking summary and live price (`routes/bookings.js`, `Frontend/booking.html`, `Frontend/booking.js`) | Ahmed Adel | Done (#26) |
| Automated test suite (61 tests, see `docs/TESTING.md`) | Ahmed Adel, Omar Saad | Done |
| GitHub Actions CI (tests on every push and pull request) | Ahmed Adel, Omar Saad | Done |
| Automatic deployment (CD): deploy job in `.github/workflows/ci.yml` | Omar Saad | Done (#34) |
| Live deployment on Azure and README link | Omar Saad | Done (#34) |
| Scrum meeting notes (`docs/scrum/`) | Whole team | Done (#33) |

**Result:** the test suite runs on every push and pull request, and every push to `main` that passes the tests is deployed automatically to
https://travelgo-gqhuhwf2hsdgh5fp.belgiumcentral-01.azurewebsites.net

On GitHub, these sprints are the milestones **Sprint 1 – Basic website**, **Sprint 2 – Ten features** and **Sprint 3 – Testing & Deployment**.
