// Owner: Ahmed Adel Eshak (Team Leader) - main server file
//
// This file only sets up Express and connects the route files.
// Each team member's endpoints live in their own file inside /routes,
// so members never have to edit the same file.

require("dotenv").config({ quiet: true });

if (!process.env.JWT_SECRET) {
    console.error("Missing JWT_SECRET. Copy .env.example to .env and fill it in.");
    process.exit(1);
}

const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json({ limit: "100kb" }));

// In Express 5, req.body is undefined when no JSON was sent.
// Make it an empty object so routes can always read req.body.something
app.use((req, res, next) => {
    if (req.body === undefined) req.body = {};
    next();
});

// Serve the website itself, so http://localhost:5000 opens index.html.
// (Opening the pages with VS Code Live Server still works too.)
app.use(express.static(path.join(__dirname, "Frontend")));

const PORT = Number(process.env.PORT) || 5000;

// TEST
app.get("/test", (req, res) => {
    res.send("Test Working!");
});

// ROUTES (one file per owner)
// useRoutes skips a file that has not been merged yet, so the server
// keeps working while the team adds their parts one by one.
function useRoutes(prefix, fileName) {
    const fullPath = path.join(__dirname, "routes", fileName + ".js");
    if (!fs.existsSync(fullPath)) {
        console.log(`(routes/${fileName}.js not added yet - skipped)`);
        return;
    }
    app.use(prefix, require(fullPath));
}

useRoutes("/", "auth");             // Ahmed    - Feature 2 (login, register)
useRoutes("/", "bookings");         // Ahmed    - Feature 3 + Muhammed - Features 1, 7
useRoutes("/", "hotels");           // Mahmoud  - Feature 5 (search, filters)
useRoutes("/", "reservations");     // Omar     - Feature 4 (booking history)
useRoutes("/", "favorites");        // Omar     - Feature 9 (wishlist)
useRoutes("/", "reviews");          // Mahmoud  - Feature 6 (reviews)
useRoutes("/", "vouchers");         // Muhammed - Feature 7 (voucher)
useRoutes("/", "images");           // Basel    - Feature 8 (photos)
useRoutes("/admin", "admin");       // Basel    - Feature 10 (admin dashboard)

// Unknown route
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Any error thrown inside a route ends up here
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON in request body" });
    }
    console.error(err);
    res.status(500).json({ message: "Something went wrong on the server" });
});

// Check the database once at start-up
pool.query("SELECT 1")
    .then(() => console.log("MySQL Connected!"))
    .catch((err) => console.log("Database Error:", err.message));

app.listen(PORT, () => {
    console.log("TravelGo Server Started!");
    console.log(`http://localhost:${PORT}`);
});
