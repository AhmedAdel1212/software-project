

const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// HOTEL REVIEWS
router.get("/hotels/:id/reviews", async (req, res) => {
    const [reviews] = await pool.query(
        `SELECT rv.id, rv.rating, rv.comment, rv.created_at, u.name AS user_name
         FROM reviews rv
         JOIN users u ON u.id = rv.user_id
         WHERE rv.hotel_id = ?
         ORDER BY rv.created_at DESC`,
        [req.params.id]
    );

    const [[summary]] = await pool.query(
        "SELECT COUNT(*) AS count, ROUND(AVG(rating), 1) AS average FROM reviews WHERE hotel_id = ?",
        [req.params.id]
    );

    // Show only the first name of the reviewer, for privacy
    reviews.forEach(review => {
        review.user_name = String(review.user_name).split(" ")[0];
    });

    res.json({
        count: summary.count,
        average: summary.average === null ? null : Number(summary.average),
        reviews
    });
});

// WRITE A REVIEW
router.post("/reviews", authenticate, async (req, res) => {
    const reservationId = Number(req.body.reservation_id);
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim();

    if (!Number.isInteger(reservationId) || reservationId < 1) {
        return res.status(400).json({ message: "Reservation is required" });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({ message: "Rating must be a whole number from 1 to 5" });
    }
    if (comment.length > 1000) {
        return res.status(400).json({ message: "Review is too long (max 1000 characters)" });
    }

    const [rows] = await pool.query(
        `SELECT r.id, r.status, rm.hotel_id,
                (r.check_out <= CURDATE()) AS completed
         FROM reservations r
         JOIN rooms rm ON rm.id = r.room_id
         WHERE r.id = ? AND r.user_id = ?`,
        [reservationId, req.user.id]
    );

    if (rows.length === 0) {
        return res.status(404).json({ message: "Reservation not found" });
    }

    const reservation = rows[0];

    if (reservation.status === "Cancelled" || !Number(reservation.completed)) {
        return res.status(400).json({ message: "You can only review a hotel after a completed stay" });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        await connection.query(
            `INSERT INTO reviews (user_id, hotel_id, reservation_id, rating, comment)
             VALUES (?, ?, ?, ?, ?)`,
            [req.user.id, reservation.hotel_id, reservationId, rating, comment || null]
        );

        // Recalculate the hotel's rating from all its reviews
        await connection.query(
            `UPDATE hotels
             SET rating = (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE hotel_id = ?)
             WHERE id = ?`,
            [reservation.hotel_id, reservation.hotel_id]
        );

        await connection.commit();
    } catch (err) {
        await connection.rollback();
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "You already reviewed this stay" });
        }
        throw err;
    } finally {
        connection.release();
    }

    res.status(201).json({ message: "Thank you for your review!" });
});

module.exports = router;
