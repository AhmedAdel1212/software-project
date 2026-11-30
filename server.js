
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5000;

// DATABASE CONNECTION
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "jdhfdkh",
    database: "travelgo"
});

db.connect((err) => {
    if (err) {
        console.log("Database Error:", err.message);
        return;
    }
    console.log("MySQL Connected!");
});

// HOME
app.get("/", (req, res) => {
    res.send("TravelGo Backend is Running!");
});

// TEST
app.get("/test", (req, res) => {
    res.send("Test Working!");
});

// REGISTER
app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name, email, hashedPassword],
            (err, result) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({ message: "Email already exists" });
                    }
                    return res.status(500).json({ message: err.message });
                }

                res.status(201).json({
                    message: "Registration successful",
                    userId: result.insertId
                });
            }
        );
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// LOGIN
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        async (err, results) => {
            if (err) return res.status(500).json({ message: err.message });

            if (results.length === 0) {
                return res.status(401).json({ message: "Invalid email or password" });
            }

            const user = results[0];
            const validPassword = await bcrypt.compare(password, user.password);

            if (!validPassword) {
                return res.status(401).json({ message: "Invalid email or password" });
            }

            res.json({
                message: "Login successful",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        }
    );
});

// GET ALL HOTELS
app.get("/hotels", (req, res) => {
    db.query("SELECT * FROM hotels", (err, results) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json(results);
    });
});

// SEARCH HOTELS BY NAME OR CITY
app.get("/hotels/search", (req, res) => {
    const search = req.query.q || "";

    db.query(
        "SELECT * FROM hotels WHERE name LIKE ? OR city LIKE ?",
        [`%${search}%`, `%${search}%`],
        (err, results) => {
            if (err) return res.status(500).json({ message: err.message });
            res.json(results);
        }
    );
});

// HOTEL DETAILS
app.get("/hotels/:id", (req, res) => {
    db.query(
        "SELECT * FROM hotels WHERE id = ?",
        [req.params.id],
        (err, results) => {
            if (err) return res.status(500).json({ message: err.message });
            if (results.length === 0) {
                return res.status(404).json({ message: "Hotel not found" });
            }
            res.json(results[0]);
        }
    );
});

// GET HOTEL ROOMS
app.get("/hotels/:id/rooms", (req, res) => {
    db.query(
        "SELECT * FROM rooms WHERE hotel_id = ?",
        [req.params.id],
        (err, results) => {
            if (err) return res.status(500).json({ message: err.message });
            res.json(results);
        }
    );
});

// CREATE RESERVATION
app.post("/reservations", (req, res) => {
    const { user_id, room_id, check_in, check_out, guests } = req.body;

    if (!user_id || !room_id || !check_in || !check_out || !guests) {
        return res.status(400).json({ message: "All fields are required" });
    }

    if (
        !Number.isInteger(Number(guests)) ||
        Number(guests) < 1 ||
        new Date(check_out) <= new Date(check_in)
    ) {
        return res.status(400).json({ message: "Invalid reservation details" });
    }

    db.query(
        "SELECT price_per_night, capacity FROM rooms WHERE id = ?",
        [room_id],
        (err, rooms) => {
            if (err) return res.status(500).json({ message: err.message });
            if (rooms.length === 0) {
                return res.status(404).json({ message: "Room not found" });
            }

            if (Number(guests) > rooms[0].capacity) {
                return res.status(400).json({ message: "Guests exceed room capacity" });
            }

            db.query(
                "SELECT DATEDIFF(?, ?) AS nights",
                [check_out, check_in],
                (dateErr, dateResult) => {
                    if (dateErr) return res.status(500).json({ message: dateErr.message });

                    const nights = dateResult[0].nights;
                    const totalPrice = nights * Number(rooms[0].price_per_night);

                    db.query(
                        `INSERT INTO reservations
                        (user_id, room_id, check_in, check_out, guests, total_price)
                        VALUES (?, ?, ?, ?, ?, ?)`,
                        [user_id, room_id, check_in, check_out, guests, totalPrice],
                        (insertErr, result) => {
                            if (insertErr) {
                                return res.status(500).json({ message: insertErr.message });
                            }

                            res.status(201).json({
                                message: "Reservation created successfully",
                                reservationId: result.insertId,
                                totalPrice
                            });
                        }
                    );
                }
            );
        }
    );
});

// GET USER RESERVATIONS
app.get("/reservations/user/:userId", (req, res) => {
    db.query(
        `SELECT r.*, h.name AS hotel_name, rm.room_type
         FROM reservations r
         JOIN rooms rm ON r.room_id = rm.id
         JOIN hotels h ON rm.hotel_id = h.id
         WHERE r.user_id = ?`,
        [req.params.userId],
        (err, results) => {
            if (err) return res.status(500).json({ message: err.message });
            res.json(results);
        }
    );
});

// CANCEL RESERVATION
app.delete("/reservations/:id", (req, res) => {
    const { user_id } = req.body;

    if (!user_id) {
        return res.status(400).json({ message: "User ID is required" });
    }

    db.query(
        "DELETE FROM reservations WHERE id = ? AND user_id = ?",
        [req.params.id, user_id],
        (err, result) => {
            if (err) return res.status(500).json({ message: err.message });

            if (result.affectedRows === 0) {
                return res.status(404).json({ message: "Reservation not found" });
            }

            res.json({ message: "Reservation cancelled successfully" });
        }
    );
});

// START SERVER
app.listen(PORT, () => {
    console.log("TravelGo Server Started!");
    console.log(`http://localhost:${PORT}`);
});

