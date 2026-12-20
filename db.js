// Owner: Ahmed Adel Eshak (Team Leader) - shared database connection
//
// One connection POOL shared by every route file.
// A pool re-connects automatically if MySQL restarts, and it lets us
// run transactions (needed for double-booking prevention).
// The settings come from the .env file (see .env.example).

require("dotenv").config({ quiet: true });
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "travelgo",
    waitForConnections: true,
    connectionLimit: 10,
    // Return DATE columns as plain "YYYY-MM-DD" strings instead of
    // JavaScript Date objects. This stops dates shifting by one day
    // because of time zones.
    dateStrings: true
});

module.exports = pool;
