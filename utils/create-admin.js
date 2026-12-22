
require("dotenv").config({ quiet: true });
const bcrypt = require("bcryptjs");
const pool = require("../db");

async function createAdmin() {
    const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const name = String(process.env.ADMIN_NAME || "TravelGo Admin").trim();
    const password = String(process.env.ADMIN_PASSWORD || "");

    if (!email || !password) {
        console.log("Add ADMIN_EMAIL and ADMIN_PASSWORD to your .env file first (see .env.example).");
        process.exitCode = 1;
        return;
    }
    if (password.length < 6) {
        console.log("ADMIN_PASSWORD must be at least 6 characters (same rule as the Sign Up page).");
        process.exitCode = 1;
        return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);

    if (existing.length > 0) {
        await pool.query(
            "UPDATE users SET name = ?, password = ?, role = 'admin' WHERE id = ?",
            [name, hashedPassword, existing[0].id]
        );
        console.log(`Updated admin account: ${email}`);
    } else {
        await pool.query(
            "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')",
            [name, email, hashedPassword]
        );
        console.log(`Created admin account: ${email}`);
    }
}

createAdmin()
    .catch((error) => {
        console.log("Could not create the admin account:", error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
