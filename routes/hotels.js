// Owner: Mahmoud Hassaan - Feature 5 (Search Filters & Sorting)
//
// GET /hotels              all hotels
// GET /hotels/search?q=    search by name or city
// GET /hotels/:id          one hotel
// GET /hotels/:id/rooms    rooms of a hotel

const express = require("express");
const pool = require("../db");

const router = express.Router();

// GET ALL HOTELS
router.get("/hotels", async (req, res) => {
    const [hotels] = await pool.query("SELECT * FROM hotels");
    res.json(hotels);
});

// SEARCH HOTELS BY NAME OR CITY
router.get("/hotels/search", async (req, res) => {
    const search = req.query.q || "";
    const [hotels] = await pool.query(
        "SELECT * FROM hotels WHERE name LIKE ? OR city LIKE ?",
        [`%${search}%`, `%${search}%`]
    );
    res.json(hotels);
});

// HOTEL DETAILS
router.get("/hotels/:id", async (req, res) => {
    const [hotels] = await pool.query("SELECT * FROM hotels WHERE id = ?", [req.params.id]);

    if (hotels.length === 0) {
        return res.status(404).json({ message: "Hotel not found" });
    }
    res.json(hotels[0]);
});

// GET HOTEL ROOMS
router.get("/hotels/:id/rooms", async (req, res) => {
    const [rooms] = await pool.query("SELECT * FROM rooms WHERE hotel_id = ?", [req.params.id]);
    res.json(rooms);
});

module.exports = router;
