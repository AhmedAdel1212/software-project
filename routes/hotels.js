

const express = require("express");
const pool = require("../db");
const { bookedRoomSql } = require("../utils/availability");
const { isValidDate } = require("../utils/dates");

const router = express.Router();

// Only these ORDER BY values are allowed (never put user text in SQL)
const SORT_OPTIONS = {
    recommended: "h.id ASC",
    price_asc: "min_price IS NULL, min_price ASC",
    price_desc: "min_price IS NULL, min_price DESC",
    rating_desc: "h.rating DESC, h.name ASC",
    name_asc: "h.name ASC"
};

// "" or missing -> null, a number -> the number, anything else -> NaN
function optionalNumber(value) {
    if (value === undefined || value === null || value === "") return null;
    return Number(value);
}

// Reads ?check_in=&check_out= . Returns { checkIn, checkOut } or { error }.
function readDates(query) {
    const checkIn = query.check_in || "";
    const checkOut = query.check_out || "";

    if (!checkIn && !checkOut) return { checkIn: null, checkOut: null };

    if (!isValidDate(checkIn) || !isValidDate(checkOut) || checkOut <= checkIn) {
        return { error: "Invalid check-in / check-out dates" };
    }
    return { checkIn, checkOut };
}

async function listHotels(req, res) {
    const search = String(req.query.q || req.query.city || "").trim();
    const minPrice = optionalNumber(req.query.min_price);
    const maxPrice = optionalNumber(req.query.max_price);
    const minRating = optionalNumber(req.query.min_rating);
    const guests = optionalNumber(req.query.guests);
    const sort = SORT_OPTIONS[req.query.sort] ? req.query.sort : "recommended";
    const dates = readDates(req.query);

    if ([minPrice, maxPrice, minRating, guests].some(value => Number.isNaN(value))) {
        return res.status(400).json({ message: "Filters must be numbers" });
    }
    if (guests !== null && (!Number.isInteger(guests) || guests < 1)) {
        return res.status(400).json({ message: "Guests must be a whole number of at least 1" });
    }
    if (dates.error) {
        return res.status(400).json({ message: dates.error });
    }

    // Conditions on ROOMS go into the JOIN, so each hotel only counts
    // the rooms that match. Conditions on HOTELS go into WHERE.
    const roomConditions = [];
    const roomParams = [];

    if (minPrice !== null) {
        roomConditions.push("r.price_per_night >= ?");
        roomParams.push(minPrice);
    }
    if (maxPrice !== null) {
        roomConditions.push("r.price_per_night <= ?");
        roomParams.push(maxPrice);
    }
    if (guests !== null) {
        roomConditions.push("r.capacity >= ?");
        roomParams.push(guests);
    }
    if (dates.checkIn) {
        roomConditions.push(`NOT ${bookedRoomSql("r.id")}`);
        roomParams.push(dates.checkOut, dates.checkIn);
    }

    const hotelConditions = ["(h.name LIKE ? OR h.city LIKE ?)"];
    const hotelParams = [`%${search}%`, `%${search}%`];

    if (minRating !== null) {
        hotelConditions.push("h.rating >= ?");
        hotelParams.push(minRating);
    }

    // If the user filtered by room details, hide hotels with no matching room
    const having = roomConditions.length > 0 ? "HAVING room_count > 0" : "";

    const sql = `
        SELECT h.id, h.name, h.city, h.address, h.description, h.rating, h.image_url,
               COUNT(r.id) AS room_count,
               MIN(r.price_per_night) AS min_price,
               MAX(r.capacity) AS max_capacity
        FROM hotels h
        LEFT JOIN rooms r
               ON r.hotel_id = h.id
              ${roomConditions.map(condition => "AND " + condition).join(" ")}
        WHERE ${hotelConditions.join(" AND ")}
        GROUP BY h.id
        ${having}
        ORDER BY ${SORT_OPTIONS[sort]}
    `;

    const [hotels] = await pool.query(sql, [...roomParams, ...hotelParams]);
    res.json(hotels);
}

// LIST / SEARCH HOTELS
router.get("/hotels", listHotels);
router.get("/hotels/search", listHotels);

// HOTEL DETAILS
router.get("/hotels/:id", async (req, res) => {
    const [hotels] = await pool.query(
        `SELECT h.*, MIN(r.price_per_night) AS min_price, COUNT(r.id) AS room_count
         FROM hotels h
         LEFT JOIN rooms r ON r.hotel_id = h.id
         WHERE h.id = ?
         GROUP BY h.id`,
        [req.params.id]
    );

    if (hotels.length === 0) {
        return res.status(404).json({ message: "Hotel not found" });
    }
    res.json(hotels[0]);
});

// HOTEL ROOMS (+ availability when dates are given)
router.get("/hotels/:id/rooms", async (req, res) => {
    const dates = readDates(req.query);
    if (dates.error) {
        return res.status(400).json({ message: dates.error });
    }

    let sql;
    let params;

    if (dates.checkIn) {
        sql = `SELECT r.*, NOT ${bookedRoomSql("r.id")} AS available
               FROM rooms r
               WHERE r.hotel_id = ?
               ORDER BY r.price_per_night ASC`;
        params = [dates.checkOut, dates.checkIn, req.params.id];
    } else {
        // No dates chosen yet: availability is unknown
        sql = `SELECT r.*, NULL AS available
               FROM rooms r
               WHERE r.hotel_id = ?
               ORDER BY r.price_per_night ASC`;
        params = [req.params.id];
    }

    const [rooms] = await pool.query(sql, params);

    // MySQL returns 1 / 0 - turn it into true / false / null
    rooms.forEach(room => {
        room.available = room.available === null ? null : Boolean(Number(room.available));
    });

    res.json(rooms);
});

module.exports = router;
