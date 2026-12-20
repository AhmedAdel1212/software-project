# TravelGo 🌍
### Hotel Booking & Price Comparison Platform

TravelGo is a web platform that helps users discover hotels, compare prices, and book their perfect stay.

## 🚀 Features
- User Authentication (Login/Register)
- Hotel Listings & Search
- Hotel & Room Details
- My Reservations
- Reservation System

## 🛠️ Tech Stack
- **Frontend:** HTML, CSS, JavaScript (`Frontend/` folder)
- **Backend:** Node.js + Express (`server.js`, `routes/`)
- **Database:** MySQL with mysql2 (`database/`)

## ▶️ Run It Locally
1. Install [Node.js](https://nodejs.org) and MySQL 8.
2. Install the packages:
   ```powershell
   npm install
   ```
3. Copy `.env.example` to `.env` and put your MySQL password in it.
4. Create the database (first time only):
   ```powershell
   mysql -u root -p < database/schema.sql
   ```
   ```powershell
   mysql -u root -p travelgo < database/seed.sql
   ```
   Then run the files in `database/migrations/` in number order.
5. Start the server and open **http://localhost:5000**:
   ```powershell
   npm start
   ```

## 📁 Project Structure
```
Frontend/      website pages, scripts and styles
routes/        API endpoints, one file per feature owner
database/      schema, demo data and migrations
server.js      starts Express and connects the routes
db.js          shared MySQL connection pool
```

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
