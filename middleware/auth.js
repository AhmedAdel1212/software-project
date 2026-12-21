// Owner: Ahmed Adel Eshak - Feature 2 (Token-Based Authentication)
//
// authenticate  -> the request must carry a valid token
//                  ("Authorization: Bearer <token>"). Sets req.user.
// requireAdmin  -> use AFTER authenticate. Only users with role "admin".
//
// Usage in a route file:
//   const { authenticate, requireAdmin } = require("../middleware/auth");
//   router.get("/something", authenticate, async (req, res) => { req.user.id ... });

const pool = require("../db");
const jwt = require("../utils/jwt");

async function authenticate(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
        return res.status(401).json({ message: "Please login first" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload) {
        return res.status(401).json({ message: "Your session has expired. Please login again" });
    }

    // Load the user from the database so a deleted user or a changed
    // role takes effect immediately.
    const [users] = await pool.query(
        "SELECT id, name, email, role FROM users WHERE id = ?",
        [payload.id]
    );

    if (users.length === 0) {
        return res.status(401).json({ message: "Account not found. Please login again" });
    }

    req.user = users[0];
    next();
}

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin access only" });
    }
    next();
}

module.exports = { authenticate, requireAdmin };
