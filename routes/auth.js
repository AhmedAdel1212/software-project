// Owner: Ahmed Adel Eshak - Feature 2 (Token-Based Authentication)
//
// POST /register   create an account
// POST /login      check email + password, return a JWT token
// GET  /me         who is logged in (needs token)

const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../db");
const jwt = require("../utils/jwt");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// REGISTER
router.post("/register", async (req, res) => {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }
    if (name.length > 100) {
        return res.status(400).json({ message: "Name is too long" });
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 150) {
        return res.status(400).json({ message: "Please enter a valid email address" });
    }
    if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const [result] = await pool.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword]
        );

        res.status(201).json({
            message: "Registration successful",
            userId: result.insertId
        });
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "Email already exists" });
        }
        throw err;
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    const [users] = await pool.query(
        "SELECT id, name, email, password, role FROM users WHERE email = ?",
        [email]
    );

    // Same message for "no such email" and "wrong password" on purpose,
    // so attackers cannot find out which emails are registered.
    if (users.length === 0) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
    }

    const hours = Number(process.env.JWT_EXPIRES_HOURS) || 24;
    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        hours * 60 * 60
    );

    res.json({
        message: "Login successful",
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    });
});

// CURRENT USER
router.get("/me", authenticate, (req, res) => {
    res.json({ user: req.user });
});

module.exports = router;
