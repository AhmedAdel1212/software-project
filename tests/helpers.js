// Shared helpers for the API tests (Node's built-in test runner).
//
// 1. Start the server:   npm start
// 2. In a second terminal:   npm test
// The tests talk to API_URL (default http://localhost:5000) and create
// their own users with unique emails, so they can run many times.

const API_URL = process.env.API_URL || "http://localhost:5000";

// api("/login", { method: "POST", body: {...}, token })  ->  { status, data }
async function api(path, { method = "GET", body, token, raw } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined || raw !== undefined) headers["Content-Type"] = "application/json";

    const response = await fetch(API_URL + path, {
        method,
        headers,
        body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined
    });

    const text = await response.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        data = text;
    }
    return { status: response.status, data };
}

// A date N days from today as "YYYY-MM-DD"
function daysFromToday(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

let counter = 0;

// Registers a brand-new user and logs in. Returns { id, email, password, token }
async function createUser(name = "Test User") {
    counter += 1;
    const email = `test.${Date.now()}.${process.pid}.${counter}@test.local`;
    const password = "secret123";

    await api("/register", { method: "POST", body: { name, email, password } });
    const login = await api("/login", { method: "POST", body: { email, password } });

    return { id: login.data.user.id, email, password, token: login.data.token };
}

module.exports = { API_URL, api, daysFromToday, createUser };
