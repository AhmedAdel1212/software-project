const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/favorites", authenticate, async (req, res) => {
    const [hotels] = await pool.query(
        `SELECT h.id, h.name, h.city, h.description, h.rating, h.image_url,
                f.created_at AS saved_at,
                MIN(r.price_per_night) AS min_price
         FROM favorites f
         JOIN hotels h ON h.id = f.hotel_id
         LEFT JOIN rooms r ON r.hotel_id = h.id
         WHERE f.user_id = ?
         GROUP BY h.id, f.created_at
         ORDER BY f.created_at DESC`,
        [req.user.id]
    );
    res.json(hotels);
});

router.get("/favorites/ids", authenticate, async (req, res) => {
    const [rows] = await pool.query(
        "SELECT hotel_id FROM favorites WHERE user_id = ?",
        [req.user.id]
    );
    res.json(rows.map(row => row.hotel_id));
});

router.post("/favorites", authenticate, async (req, res) => {
    const hotelId = Number(req.body.hotel_id);

    if (!Number.isInteger(hotelId) || hotelId < 1) {
        return res.status(400).json({ message: "Hotel is required" });
    }

    const [hotels] = await pool.query("SELECT id FROM hotels WHERE id = ?", [hotelId]);
    if (hotels.length === 0) {
        return res.status(404).json({ message: "Hotel not found" });
    }

    // INSERT IGNORE: saving the same hotel twice is not an error
    await pool.query(
        "INSERT IGNORE INTO favorites (user_id, hotel_id) VALUES (?, ?)",
        [req.user.id, hotelId]
    );

    res.status(201).json({ message: "Saved to your wishlist" });
});

router.delete("/favorites/:hotelId", authenticate, async (req, res) => {
    await pool.query(
        "DELETE FROM favorites WHERE user_id = ? AND hotel_id = ?",
        [req.user.id, req.params.hotelId]
    );
    res.json({ message: "Removed from your wishlist" });
});

module.exports = router;
