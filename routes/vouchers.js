
const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/reservations/:id/voucher", authenticate, async (req, res) => {
    const [rows] = await pool.query(
        `SELECT r.id, r.user_id, r.confirmation_code, r.check_in, r.check_out, r.guests,
                r.total_price, r.status, r.created_at, r.cancelled_at,
                DATEDIFF(r.check_out, r.check_in) AS nights,
                CASE
                    WHEN r.status = 'Cancelled'   THEN 'Cancelled'
                    WHEN r.check_out <= CURDATE() THEN 'Completed'
                    ELSE 'Confirmed'
                END AS status_label,
                u.name AS guest_name, u.email AS guest_email,
                rm.room_type, rm.capacity,
                h.id AS hotel_id, h.name AS hotel_name, h.city, h.address,
                h.image_url AS hotel_image_url
         FROM reservations r
         JOIN users u ON u.id = r.user_id
         JOIN rooms rm ON rm.id = r.room_id
         JOIN hotels h ON h.id = rm.hotel_id
         WHERE r.id = ?`,
        [req.params.id]
    );

    const voucher = rows[0];

    // Same answer for "does not exist" and "not yours", so nobody can
    // guess other people's reservation numbers.
    if (!voucher || (voucher.user_id !== req.user.id && req.user.role !== "admin")) {
        return res.status(404).json({ message: "Reservation not found" });
    }

    // Price per night at the time of booking (room prices can change later)
    voucher.price_per_night = voucher.nights > 0
        ? Number(voucher.total_price) / voucher.nights
        : Number(voucher.total_price);

    delete voucher.user_id;
    res.json(voucher);
});

module.exports = router;
