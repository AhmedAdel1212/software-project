// Owner: Ahmed Adel Eshak (Team Leader) - shared frontend helpers
//
// Every page loads this file FIRST:
//   <script src="config.js"></script>
//   <script src="nav.js"></script>
//   <script src="your-page.js"></script>
//
// It gives all pages the same API address, login helpers,
// a fetch helper that sends the token, and formatting helpers.

// Opened from the Node server (http://localhost:5000)  -> same address.
// Opened with VS Code Live Server (port 5500) or by double-clicking
// the file                                              -> http://localhost:5000
const API_URL = (window.location.protocol === "file:" || ["5500", "5501"].includes(window.location.port))
    ? "http://localhost:5000"
    : window.location.origin;

/* ---------- LOGIN SESSION (Feature 2) ---------- */

function getToken() {
    return localStorage.getItem("travelgoToken");
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("travelgoUser") || "null");
}

function isLoggedIn() {
    return Boolean(getToken() && getCurrentUser());
}

function isAdmin() {
    const user = getCurrentUser();
    return Boolean(user && user.role === "admin");
}

function saveSession(token, user) {
    localStorage.setItem("travelgoToken", token);
    localStorage.setItem("travelgoUser", JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem("travelgoToken");
    localStorage.removeItem("travelgoUser");
}

// Send the user to the login page, then bring them back here afterwards
function redirectToLogin() {
    const back = window.location.pathname.split("/").pop() + window.location.search;
    window.location.href = `login.html?redirect=${encodeURIComponent(back)}`;
}

/* ---------- API HELPER ---------- */

// apiFetch("/hotels")                                  -> GET
// apiFetch("/reservations", { method: "POST", body: { ... } })
// Adds the token automatically and throws an Error with the
// server's message when the request fails.
async function apiFetch(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    const token = getToken();

    if (token) headers.Authorization = `Bearer ${token}`;

    let body = options.body;
    if (body !== undefined && typeof body !== "string") {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(API_URL + path, { ...options, headers, body });
    } catch (networkError) {
        throw new Error("Cannot connect to server.");
    }

    const data = await response.json().catch(() => ({}));

    if (response.status === 401 && token) {
        // Token expired or invalid: log out locally
        clearSession();
    }

    if (!response.ok) {
        const error = new Error(data.message || "Request failed");
        error.status = response.status;
        throw error;
    }

    return data;
}

/* ---------- FORMATTING HELPERS ---------- */

// 2200 -> "2,200 EGP"
function formatPrice(value) {
    const number = Number(value) || 0;
    return number.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " EGP";
}

// "2026-12-24" -> "Thu, 24 Dec 2026"
function formatDate(dateText) {
    if (!dateText) return "";
    const [year, month, day] = String(dateText).slice(0, 10).split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-GB", {
        weekday: "short", day: "numeric", month: "short", year: "numeric"
    });
}

// Today as "YYYY-MM-DD" (for <input type="date" min="...">)
function todayISO() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

// "2026-12-24" + 1 -> "2026-12-25"
function addDaysISO(dateText, days) {
    const [year, month, day] = dateText.split("-").map(Number);
    const date = new Date(year, month - 1, day + days);
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${m}-${d}`;
}

function nightsBetween(checkIn, checkOut) {
    if (!checkIn || !checkOut) return 0;
    const start = Date.parse(checkIn + "T00:00:00Z");
    const end = Date.parse(checkOut + "T00:00:00Z");
    return Math.round((end - start) / 86400000);
}

// Use this whenever you put database text inside innerHTML
function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// "4.5" -> "★★★★½" style text, used by hotels, details and reviews
function starText(rating) {
    const value = Math.round((Number(rating) || 0) * 2) / 2;
    const full = Math.floor(value);
    return "★".repeat(full) + (value % 1 ? "½" : "") + "☆".repeat(5 - Math.ceil(value));
}

// Image with a fallback picture if the file is missing (Feature 8)
const PLACEHOLDER_HOTEL_IMAGE = "images/placeholder-hotel.svg";
const PLACEHOLDER_ROOM_IMAGE = "images/placeholder-room.svg";

function createImage(src, alt, fallback, className) {
    const img = document.createElement("img");
    img.src = src || fallback;
    img.alt = alt || "";
    img.loading = "lazy";
    if (className) img.className = className;
    img.onerror = () => {
        img.onerror = null;
        img.src = fallback;
    };
    return img;
}
