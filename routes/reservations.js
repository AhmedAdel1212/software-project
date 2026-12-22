// Owner: Muhammed Majdi Bdair - Feature 4 (Cancellation with Booking History)
//
// GET   /reservations/me            all reservations of the logged-in user
// PATCH /reservations/:id/cancel    cancel (the row is KEPT, status = 'Cancelled')
//
// Status rules
//   Stored in the database:  'Confirmed'  or  'Cancelled'
//                            ('Pending' = old rows from before this feature;
//                             treated exactly like 'Confirmed')
//   Calculated from dates:   upcoming   check-out is after today
//                            past       check-out is today or earlier  ("Completed")
//                            cancelled  status is 'Cancelled'
//
// Cancellation policy: free cancellation until the day BEFORE check-in.

const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

// Same SQL used by the list and by Feature 6 (reviews) so the rules match
const SECTION_SQL = `
    CASE
        WHEN r.status = 'Cancelled'      THEN 'cancelled'
        WHEN r.check_out <= CURDATE()    THEN 'past'
        ELSE 'upcoming'
    END`;

const STATUS_LABEL_SQL = `
    CASE
        WHEN r.status = 'Cancelled'      THEN 'Cancelled'
        WHEN r.check_out <= CURDATE()    THEN 'Completed'
        WHEN r.check_in <= CURDATE()     THEN 'Checked in'
        ELSE 'Confirmed'
    END`;

// MY RESERVATIONS
router.get("/reservations/me", authenticate, async (req, res) => {
    const [reservations] = await pool.query(
        `SELECT r.id, r.room_id, r.check_in, r.check_out, r.guests, r.total_price,
                r.status, r.confirmation_code, r.created_at, r.cancelled_at,
                DATEDIFF(r.check_out, r.check_in) AS nights,
                rm.room_type,
                h.id AS hotel_id, h.name AS hotel_name, h.city,
                h.image_url AS hotel_image_url,
                ${SECTION_SQL} AS section,
                ${STATUS_LABEL_SQL} AS status_label,
                (r.status <> 'Cancelled' AND r.check_in > CURDATE()) AS can_cancel,
                (r.status <> 'Cancelled' AND r.check_out <= CURDATE() AND rv.id IS NULL) AS can_review,
                rv.rating AS review_rating
         FROM reservations r
         JOIN rooms rm ON r.room_id = rm.id
         JOIN hotels h ON rm.hotel_id = h.id
         LEFT JOIN reviews rv ON rv.reservation_id = r.id
         WHERE r.user_id = ?
         ORDER BY r.check_in DESC, r.id DESC`,
        [req.user.id]
    );

    reservations.forEach(reservation => {
        reservation.can_cancel = Boolean(Number(reservation.can_cancel));
        reservation.can_review = Boolean(Number(reservation.can_review));
    });

    res.json(reservations);
});

// CANCEL RESERVATION (soft cancel - the booking stays in history)
router.patch("/reservations/:id/cancel", authenticate, async (req, res) => {
    const [rows] = await pool.query(
        `SELECT id, status, (check_in > CURDATE()) AS before_check_in
         FROM reservations
         WHERE id = ? AND user_id = ?`,
        [req.params.id, req.user.id]
    );

    // Also "not found" when it belongs to someone else
    if (rows.length === 0) {
        return res.status(404).json({ message: "Reservation not found" });
    }

    const reservation = rows[0];

    if (reservation.status === "Cancelled") {
        return res.status(400).json({ message: "This reservation is already cancelled" });
    }
    if (!Number(reservation.before_check_in)) {
        return res.status(400).json({
            message: "This reservation can no longer be cancelled (free cancellation ends the day before check-in)"
        });
    }

    await pool.query(
        "UPDATE reservations SET status = 'Cancelled', cancelled_at = NOW() WHERE id = ?",
        [reservation.id]
    );

    res.json({ message: "Reservation cancelled successfully" });
});

module.exports = router;
