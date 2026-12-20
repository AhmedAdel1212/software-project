// Owner: Omar Saad - Feature 4 (Cancellation with Booking History)
//
// GET    /reservations/me    reservations of the logged-in user
// DELETE /reservations/:id   cancel one of your reservations
// Both need login.

const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// MY RESERVATIONS
// (replaces the old /reservations/user/:userId, which let anyone read
// anyone's bookings by changing the number in the URL)
router.get("/reservations/me", authenticate, async (req, res) => {
    const [reservations] = await pool.query(
        `SELECT r.*, h.name AS hotel_name, rm.room_type
         FROM reservations r
         JOIN rooms rm ON r.room_id = rm.id
         JOIN hotels h ON rm.hotel_id = h.id
         WHERE r.user_id = ?`,
        [req.user.id]
    );
    res.json(reservations);
});

// CANCEL RESERVATION
router.delete("/reservations/:id", authenticate, async (req, res) => {
    const [result] = await pool.query(
        "DELETE FROM reservations WHERE id = ? AND user_id = ?",
        [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Reservation not found" });
    }

    res.json({ message: "Reservation cancelled successfully" });
});

module.exports = router;
