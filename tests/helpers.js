// Shared helpers for the API tests:
// - builds a separate test database from database/schema.sql and seed.sql
// - starts the real server on a test port, connected to that database
// - small fetch helpers
//
// The test database name comes from TEST_DB_NAME (default "travelgo_test").
// It is never the real "travelgo" database.

require("dotenv").config({ quiet: true });
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");

const ROOT = path.join(__dirname, "..");
const TEST_DB = process.env.TEST_DB_NAME || "travelgo_test";
const PORT = Number(process.env.TEST_PORT) || 5099;
const BASE_URL = `http://localhost:${PORT}`;

if (TEST_DB === "travelgo" || TEST_DB === process.env.DB_NAME) {
    throw new Error("TEST_DB_NAME must be a separate database, not the real one");
}

const dbSettings = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || ""
};

// Remove CREATE DATABASE / USE lines so the scripts run inside the test database
function readSql(file) {
    return fs.readFileSync(path.join(ROOT, "database", file), "utf8")
        .replace(/CREATE DATABASE[^;]*;/gi, "")
        .replace(/^\s*USE\s+\w+\s*;/gim, "");
}

async function createTestDatabase() {
    const server = await mysql.createConnection({ ...dbSettings, multipleStatements: true });
    await server.query(`DROP DATABASE IF EXISTS \`${TEST_DB}\``);
    await server.query(`CREATE DATABASE \`${TEST_DB}\``);
    await server.end();

    const db = await mysql.createConnection({
        ...dbSettings,
        database: TEST_DB,
        multipleStatements: true,
        dateStrings: true
    });
    await db.query(readSql("schema.sql"));
    await db.query(readSql("seed.sql"));

    // An admin account for the admin dashboard tests
    const hash = await bcrypt.hash("admin-test-123", 10);
    await db.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
        ["Test Admin", "admin@example.test", hash]
    );
    return db;
}

async function dropTestDatabase(db) {
    if (db) {
        await db.query(`DROP DATABASE IF EXISTS \`${TEST_DB}\``);
        await db.end();
    }
}

// Start server.js as a separate process using the test database
function startServer() {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, ["server.js"], {
            cwd: ROOT,
            env: {
                ...process.env,
                PORT: String(PORT),
                DB_NAME: TEST_DB,
                JWT_SECRET: process.env.JWT_SECRET || "test-secret-for-ci",
                JWT_EXPIRES_HOURS: "1"
            },
            stdio: ["ignore", "pipe", "pipe"]
        });

        let output = "";
        const timer = setTimeout(() => {
            child.kill();
            reject(new Error("Server did not start in time:\n" + output));
        }, 15000);

        const onData = chunk => {
            output += chunk;
            if (output.includes(`localhost:${PORT}`)) {
                clearTimeout(timer);
                resolve(child);
            }
        };
        child.stdout.on("data", onData);
        child.stderr.on("data", onData);
        child.on("exit", code => {
            clearTimeout(timer);
            reject(new Error(`Server stopped (code ${code}):\n${output}`));
        });
    });
}

function stopServer(child) {
    if (child) {
        child.removeAllListeners("exit");
        child.kill();
    }
}

// Call the API and return { status, body }
async function api(method, url, { token, body } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(BASE_URL + url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } catch { data = text; }
    return { status: response.status, body: data };
}

// Register a new user and return their token
async function newUser(name) {
    const email = `${name.toLowerCase().replace(/\s+/g, ".")}.${Date.now()}${Math.floor(Math.random() * 1000)}@example.test`;
    await api("POST", "/register", { body: { name, email, password: "secret123" } });
    const login = await api("POST", "/login", { body: { email, password: "secret123" } });
    return { email, token: login.body.token, user: login.body.user };
}

// A date N days from today, as YYYY-MM-DD
function daysFromToday(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

module.exports = {
    createTestDatabase,
    dropTestDatabase,
    startServer,
    stopServer,
    api,
    newUser,
    daysFromToday
};
