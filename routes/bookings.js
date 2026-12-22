// Owner: Ahmed Adel Eshak - Feature 3 (Booking Summary & Live Price)
// Uses: Muhammed's isRoomBooked (Feature 1) and generateUniqueCode (Feature 7)
//
// GET  /rooms/:id       room + hotel information for the booking summary
// POST /reservations    create a reservation (needs login)

const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");
const { validateStayDates, nightsBetween } = require("../utils/dates");
const { isRoomBooked } = require("../utils/availability");
const { generateUniqueCode } = require("../utils/confirmationCode");

const router = express.Router();

// ROOM SUMMARY
router.get("/rooms/:id", async (req, res) => {
    const [rooms] = await pool.query(
        `SELECT r.id, r.hotel_id, r.room_type, r.price_per_night, r.capacity, r.image_url,
                h.name AS hotel_name, h.city, h.address, h.rating,
                h.image_url AS hotel_image_url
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

    const dateError = validateStayDates(checkIn, checkOut);
    if (dateError) {
        return res.status(400).json({ message: dateError });
    }

    // A TRANSACTION makes "check availability + insert" happen as one step.
    // "SELECT ... FOR UPDATE" locks the room row, so if two people press
    // "Confirm" at the same moment, the second one waits for the first
    // one to finish and then sees the new reservation.
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [rooms] = await connection.query(
            "SELECT id, price_per_night, capacity FROM rooms WHERE id = ? FOR UPDATE",
            [roomId]
        );

        if (rooms.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: "Room not found" });
        }

        const room = rooms[0];

        if (guests > room.capacity) {
            await connection.rollback();
            return res.status(400).json({ message: "Guests exceed room capacity" });
        }

        if (await isRoomBooked(connection, roomId, checkIn, checkOut)) {
            await connection.rollback();
            return res.status(409).json({
                message: "Sorry, this room is already booked for some of the selected dates"
            });
        }

        const nights = nightsBetween(checkIn, checkOut);
        const totalPrice = nights * Number(room.price_per_night);
        const confirmationCode = await generateUniqueCode(connection);

        const [result] = await connection.query(
            `INSERT INTO reservations
             (user_id, room_id, check_in, check_out, guests, total_price, status, confirmation_code)
             VALUES (?, ?, ?, ?, ?, ?, 'Confirmed', ?)`,
            [req.user.id, roomId, checkIn, checkOut, guests, totalPrice, confirmationCode]
        );

        await connection.commit();

        res.status(201).json({
            message: "Reservation created successfully",
            reservationId: result.insertId,
            confirmationCode,
            nights,
            totalPrice
        });
    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
});

module.exports = router;
