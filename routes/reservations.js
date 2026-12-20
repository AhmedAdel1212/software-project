// Owner: Omar Saad - Feature 4 (Cancellation with Booking History)
//
// GET    /reservations/user/:userId   reservations of a user
// DELETE /reservations/:id            cancel a reservation

const express = require("express");
const pool = require("../db");

const router = express.Router();

// GET USER RESERVATIONS
router.get("/reservations/user/:userId", async (req, res) => {
    const [reservations] = await pool.query(
        `SELECT r.*, h.name AS hotel_name, rm.room_type
         FROM reservations r
         JOIN rooms rm ON r.room_id = rm.id
         JOIN hotels h ON rm.hotel_id = h.id
         WHERE r.user_id = ?`,
        [req.params.userId]
    );
    res.json(reservations);
});

// CANCEL RESERVATION
router.delete("/reservations/:id", async (req, res) => {
    const { user_id } = req.body;

    if (!user_id) {
        return res.status(400).json({ message: "User ID is required" });
    }

    const [result] = await pool.query(
        "DELETE FROM reservations WHERE id = ? AND user_id = ?",
        [req.params.id, user_id]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Reservation not found" });
    }

    res.json({ message: "Reservation cancelled successfully" });
});

module.exports = router;
