
require("dotenv").config({ quiet: true });
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "travelgo",
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    // Azure Database for MySQL: set DB_SSL=true to connect over TLS
    // (not needed for a local MySQL)
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: true } : undefined
});

module.exports = pool;
