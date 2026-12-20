// Owners: Ahmed Adel Eshak - Feature 3 (Booking Summary)
//         Muhammed Majdi Bdair - Feature 1 (Availability) + Feature 7 (Confirmation)
//
// GET  /rooms/:id       room + hotel information for the booking summary
// POST /reservations    create a reservation (needs login)

const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");
const { validateStayDates, nightsBetween } = require("../utils/dates");

const router = express.Router();

// ROOM SUMMARY
router.get("/rooms/:id", async (req, res) => {
    const [rooms] = await pool.query(
        `SELECT r.id, r.hotel_id, r.room_type, r.price_per_night, r.capacity,
                h.name AS hotel_name, h.city, h.address, h.rating
         FROM rooms r
         JOIN hotels h ON h.id = r.hotel_id
         WHERE r.id = ?`,
        [req.params.id]
    );

    if (rooms.length === 0) {
        return res.status(404).json({ message: "Room not found" });
    }
    res.json(rooms[0]);
});

// CREATE RESERVATION
router.post("/reservations", authenticate, async (req, res) => {
    // The user comes from the token, never from the request body,
    // so nobody can book in someone else's name.
    const roomId = Number(req.body.room_id);
    const guests = Number(req.body.guests);
    const checkIn = req.body.check_in;
    const checkOut = req.body.check_out;

    if (!roomId || !checkIn || !checkOut || !req.body.guests) {
        return res.status(400).json({ message: "All fields are required" });
    }
    if (!Number.isInteger(roomId) || !Number.isInteger(guests) || guests < 1) {
        return res.status(400).json({ message: "Invalid reservation details" });
    }

    // Real calendar dates, check-out after check-in, no past dates,
    // at most 30 nights
    const dateError = validateStayDates(checkIn, checkOut);
    if (dateError) {
        return res.status(400).json({ message: dateError });
    }

    const [rooms] = await pool.query(
        "SELECT price_per_night, capacity FROM rooms WHERE id = ?",
        [roomId]
    );

    if (rooms.length === 0) {
        return res.status(404).json({ message: "Room not found" });
    }
    if (guests > rooms[0].capacity) {
        return res.status(400).json({ message: "Guests exceed room capacity" });
    }

    // The SERVER calculates the price. The price shown on the booking
    // page is only a preview and is never trusted.
    const nights = nightsBetween(checkIn, checkOut);
    const totalPrice = nights * Number(rooms[0].price_per_night);

    const [result] = await pool.query(
        `INSERT INTO reservations
         (user_id, room_id, check_in, check_out, guests, total_price)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.user.id, roomId, checkIn, checkOut, guests, totalPrice]
    );

    res.status(201).json({
        message: "Reservation created successfully",
        reservationId: result.insertId,
        nights,
        totalPrice
    });
});

module.exports = router;
