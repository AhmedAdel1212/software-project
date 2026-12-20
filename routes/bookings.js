// Owners: Ahmed Adel Eshak - Feature 3 (Booking Summary)
//         Muhammed Majdi Bdair - Feature 1 (Availability) + Feature 7 (Confirmation)
//
// POST /reservations    create a reservation (needs login)

const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// CREATE RESERVATION
router.post("/reservations", authenticate, async (req, res) => {
    // The user comes from the token, never from the request body,
    // so nobody can book in someone else's name.
    const { room_id, check_in, check_out, guests } = req.body;

    if (!room_id || !check_in || !check_out || !guests) {
        return res.status(400).json({ message: "All fields are required" });
    }

    if (
        !Number.isInteger(Number(guests)) ||
        Number(guests) < 1 ||
        new Date(check_out) <= new Date(check_in)
    ) {
        return res.status(400).json({ message: "Invalid reservation details" });
    }

    const [rooms] = await pool.query(
        "SELECT price_per_night, capacity FROM rooms WHERE id = ?",
        [room_id]
    );

    if (rooms.length === 0) {
        return res.status(404).json({ message: "Room not found" });
    }
    if (Number(guests) > rooms[0].capacity) {
        return res.status(400).json({ message: "Guests exceed room capacity" });
    }

    const [dateResult] = await pool.query("SELECT DATEDIFF(?, ?) AS nights", [check_out, check_in]);
    const nights = dateResult[0].nights;
    const totalPrice = nights * Number(rooms[0].price_per_night);

    const [result] = await pool.query(
        `INSERT INTO reservations
         (user_id, room_id, check_in, check_out, guests, total_price)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.user.id, room_id, check_in, check_out, guests, totalPrice]
    );

    res.status(201).json({
        message: "Reservation created successfully",
        reservationId: result.insertId,
        totalPrice
    });
});

module.exports = router;
