

const express = require("express");
const pool = require("../db");
const { authenticate, requireAdmin } = require("../middleware/auth");
const { todayString } = require("../utils/dates");

const router = express.Router();

// Protect EVERY route below
router.use(authenticate, requireAdmin);

/* ---------- VALIDATION HELPERS ---------- */

// Image: a file in Frontend/images/... or a web address (http/https)
const IMAGE_PATTERN = /^(https?:\/\/|images\/)[^\s"'<>()]+$/i;

function cleanText(value, maxLength) {
    const text = String(value ?? "").trim();
    return text.length > maxLength ? null : text;
}

// Returns { hotel } or { error }
function readHotel(body) {
    const hotel = {
        name: cleanText(body.name, 150),
        city: cleanText(body.city, 100),
        address: cleanText(body.address, 255),
        description: cleanText(body.description, 2000),
        image_url: cleanText(body.image_url, 255)
    };

    if (!hotel.name || !hotel.city) return { error: "Hotel name and city are required" };
    if (Object.values(hotel).includes(null)) return { error: "One of the fields is too long" };
    if (hotel.image_url && !IMAGE_PATTERN.test(hotel.image_url)) {
        return { error: "Image must start with images/ or http(s)://" };
    }

    hotel.address = hotel.address || null;
    hotel.description = hotel.description || null;
    hotel.image_url = hotel.image_url || null;
    return { hotel };
}

// Returns { room } or { error }
function readRoom(body) {
    const room = {
        room_type: cleanText(body.room_type, 100),
        price_per_night: Number(body.price_per_night),
        capacity: Number(body.capacity),
        image_url: cleanText(body.image_url, 255)
    };

    if (!room.room_type) return { error: "Room type is required" };
    if (room.image_url === null) return { error: "Image address is too long" };
    if (!Number.isFinite(room.price_per_night) || room.price_per_night <= 0 || room.price_per_night > 99999999) {
        return { error: "Price per night must be a positive number" };
    }
    if (!Number.isInteger(room.capacity) || room.capacity < 1 || room.capacity > 20) {
        return { error: "Capacity must be a whole number from 1 to 20" };
    }
    if (room.image_url && !IMAGE_PATTERN.test(room.image_url)) {
        return { error: "Image must start with images/ or http(s)://" };
    }

    room.image_url = room.image_url || null;
    return { room };
}

/* ---------- DASHBOARD STATISTICS ---------- */

router.get("/stats", async (req, res) => {
    const [[totals]] = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM users)  AS users,
            (SELECT COUNT(*) FROM hotels) AS hotels,
            (SELECT COUNT(*) FROM rooms)  AS rooms,
            (SELECT COUNT(*) FROM reservations WHERE status <> 'Cancelled') AS bookings,
            (SELECT COUNT(*) FROM reservations WHERE status = 'Cancelled')  AS cancelled,
            (SELECT COUNT(*) FROM reservations
              WHERE status <> 'Cancelled' AND check_out > CURDATE())       AS upcoming,
            (SELECT COALESCE(SUM(total_price), 0) FROM reservations
              WHERE status <> 'Cancelled')                                  AS revenue,
            (SELECT COUNT(*) FROM reviews) AS reviews
    `);

    // Revenue and bookings per hotel
    const [hotels] = await pool.query(`
        SELECT h.id, h.name, h.city, h.rating,
               COUNT(DISTINCT rm.id) AS rooms,
               COUNT(DISTINCT CASE WHEN r.status <> 'Cancelled' THEN r.id END) AS bookings,
               COALESCE(SUM(CASE WHEN r.status <> 'Cancelled' THEN r.total_price END), 0) AS revenue
        FROM hotels h
        LEFT JOIN rooms rm ON rm.hotel_id = h.id
        LEFT JOIN reservations r ON r.room_id = rm.id
        GROUP BY h.id
        ORDER BY revenue DESC, h.name ASC
    `);

    // Occupancy this month = booked room-nights / (rooms x days in month)
    const today = todayString();
    const monthStart = today.slice(0, 8) + "01";
    const [year, month] = monthStart.split("-").map(Number);
    const nextMonth = month === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(month + 1).padStart(2, "0")}-01`;
    const daysInMonth = new Date(year, month, 0).getDate();

    const [nights] = await pool.query(
        `SELECT rm.hotel_id,
                SUM(DATEDIFF(LEAST(r.check_out, ?), GREATEST(r.check_in, ?))) AS booked_nights
         FROM reservations r
         JOIN rooms rm ON rm.id = r.room_id
         WHERE r.status <> 'Cancelled' AND r.check_in < ? AND r.check_out > ?
         GROUP BY rm.hotel_id`,
        [nextMonth, monthStart, nextMonth, monthStart]
    );

    const nightsByHotel = {};
    nights.forEach(row => { nightsByHotel[row.hotel_id] = Number(row.booked_nights); });

    hotels.forEach(hotel => {
        const possible = hotel.rooms * daysInMonth;
        const booked = nightsByHotel[hotel.id] || 0;
        hotel.occupancy = possible > 0 ? Math.round((booked / possible) * 1000) / 10 : 0;
        hotel.revenue = Number(hotel.revenue);
    });

    // Revenue per month (by check-in date), last 6 months
    const [monthly] = await pool.query(`
        SELECT DATE_FORMAT(check_in, '%Y-%m') AS month,
               COUNT(*) AS bookings,
               SUM(total_price) AS revenue
        FROM reservations
        WHERE status <> 'Cancelled'
          AND check_in >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 5 MONTH)
        GROUP BY month
        ORDER BY month ASC
    `);

    // Most booked cities
    const [cities] = await pool.query(`
        SELECT h.city, COUNT(*) AS bookings
        FROM reservations r
        JOIN rooms rm ON rm.id = r.room_id
        JOIN hotels h ON h.id = rm.hotel_id
        WHERE r.status <> 'Cancelled'
        GROUP BY h.city
        ORDER BY bookings DESC
        LIMIT 5
    `);

    totals.revenue = Number(totals.revenue);
    monthly.forEach(row => { row.revenue = Number(row.revenue); });

    res.json({ totals, hotels, monthly, cities, month: monthStart.slice(0, 7) });
});

/* ---------- RESERVATIONS ---------- */

router.get("/reservations", async (req, res) => {
    const status = req.query.status || "all";
    const search = String(req.query.q || "").trim();

    const conditions = [];
    const params = [];

    if (status === "upcoming") conditions.push("r.status <> 'Cancelled' AND r.check_out > CURDATE()");
    else if (status === "past") conditions.push("r.status <> 'Cancelled' AND r.check_out <= CURDATE()");
    else if (status === "cancelled") conditions.push("r.status = 'Cancelled'");

    if (search) {
        conditions.push("(u.name LIKE ? OR u.email LIKE ? OR h.name LIKE ? OR r.confirmation_code LIKE ?)");
        params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";

    const [reservations] = await pool.query(
        `SELECT r.id, r.confirmation_code, r.check_in, r.check_out, r.guests,
                r.total_price, r.status, r.created_at,
                CASE
                    WHEN r.status = 'Cancelled'   THEN 'Cancelled'
                    WHEN r.check_out <= CURDATE() THEN 'Completed'
                    ELSE 'Confirmed'
                END AS status_label,
                u.name AS guest_name, u.email AS guest_email,
                h.name AS hotel_name, rm.room_type
         FROM reservations r
         JOIN users u ON u.id = r.user_id
         JOIN rooms rm ON rm.id = r.room_id
         JOIN hotels h ON h.id = rm.hotel_id
         ${where}
         ORDER BY r.created_at DESC, r.id DESC
         LIMIT 300`,
        params
    );

    res.json(reservations);
});

router.patch("/reservations/:id/cancel", async (req, res) => {
    const [result] = await pool.query(
        `UPDATE reservations
         SET status = 'Cancelled', cancelled_at = NOW()
         WHERE id = ? AND status <> 'Cancelled' AND check_out > CURDATE()`,
        [req.params.id]
    );

    if (result.affectedRows === 0) {
        return res.status(400).json({ message: "Reservation not found, already cancelled, or already completed" });
    }
    res.json({ message: "Reservation cancelled" });
});

/* ---------- HOTELS ---------- */

router.get("/hotels", async (req, res) => {
    const [hotels] = await pool.query(`
        SELECT h.*,
               (SELECT COUNT(*) FROM rooms rm WHERE rm.hotel_id = h.id) AS room_count,
               (SELECT COUNT(*) FROM reservations r JOIN rooms rm ON rm.id = r.room_id
                 WHERE rm.hotel_id = h.id) AS reservation_count,
               (SELECT COUNT(*) FROM hotel_images hi WHERE hi.hotel_id = h.id) AS image_count
        FROM hotels h
        ORDER BY h.id ASC
    `);
    res.json(hotels);
});

router.post("/hotels", async (req, res) => {
    const { hotel, error } = readHotel(req.body);
    if (error) return res.status(400).json({ message: error });

    const [result] = await pool.query(
        `INSERT INTO hotels (name, city, address, description, image_url)
         VALUES (?, ?, ?, ?, ?)`,
        [hotel.name, hotel.city, hotel.address, hotel.description, hotel.image_url]
    );
    res.status(201).json({ message: "Hotel added", id: result.insertId });
});

router.put("/hotels/:id", async (req, res) => {
    const { hotel, error } = readHotel(req.body);
    if (error) return res.status(400).json({ message: error });

    // Note: rating is NOT editable - it is calculated from reviews (Feature 6)
    const [result] = await pool.query(
        `UPDATE hotels SET name = ?, city = ?, address = ?, description = ?, image_url = ?
         WHERE id = ?`,
        [hotel.name, hotel.city, hotel.address, hotel.description, hotel.image_url, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Hotel not found" });
    res.json({ message: "Hotel updated" });
});

router.delete("/hotels/:id", async (req, res) => {
    const hotelId = req.params.id;

    // Never delete booking history
    const [[usage]] = await pool.query(
        `SELECT COUNT(*) AS count FROM reservations r
         JOIN rooms rm ON rm.id = r.room_id
         WHERE rm.hotel_id = ?`,
        [hotelId]
    );
    if (usage.count > 0) {
        return res.status(409).json({
            message: `This hotel has ${usage.count} reservation(s) and cannot be deleted`
        });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        await connection.query("DELETE FROM hotel_images WHERE hotel_id = ?", [hotelId]);
        await connection.query("DELETE FROM favorites WHERE hotel_id = ?", [hotelId]);
        await connection.query("DELETE FROM reviews WHERE hotel_id = ?", [hotelId]);
        await connection.query("DELETE FROM rooms WHERE hotel_id = ?", [hotelId]);
        const [result] = await connection.query("DELETE FROM hotels WHERE id = ?", [hotelId]);
        await connection.commit();

        if (result.affectedRows === 0) return res.status(404).json({ message: "Hotel not found" });
        res.json({ message: "Hotel deleted" });
    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
});

/* ---------- ROOMS ---------- */

router.post("/rooms", async (req, res) => {
    const hotelId = Number(req.body.hotel_id);
    const { room, error } = readRoom(req.body);
    if (error) return res.status(400).json({ message: error });

    const [hotels] = await pool.query("SELECT id FROM hotels WHERE id = ?", [hotelId]);
    if (hotels.length === 0) return res.status(404).json({ message: "Hotel not found" });

    const [result] = await pool.query(
        `INSERT INTO rooms (hotel_id, room_type, price_per_night, capacity, image_url)
         VALUES (?, ?, ?, ?, ?)`,
        [hotelId, room.room_type, room.price_per_night, room.capacity, room.image_url]
    );
    res.status(201).json({ message: "Room added", id: result.insertId });
});

router.put("/rooms/:id", async (req, res) => {
    const { room, error } = readRoom(req.body);
    if (error) return res.status(400).json({ message: error });

    // Existing reservations keep the price they were booked with (total_price)
    const [result] = await pool.query(
        `UPDATE rooms SET room_type = ?, price_per_night = ?, capacity = ?, image_url = ?
         WHERE id = ?`,
        [room.room_type, room.price_per_night, room.capacity, room.image_url, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: "Room not found" });
    res.json({ message: "Room updated" });
});

router.delete("/rooms/:id", async (req, res) => {
    const [[usage]] = await pool.query(
        "SELECT COUNT(*) AS count FROM reservations WHERE room_id = ?",
        [req.params.id]
    );
    if (usage.count > 0) {
        return res.status(409).json({
            message: `This room has ${usage.count} reservation(s) and cannot be deleted`
        });
    }

    const [result] = await pool.query("DELETE FROM rooms WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Room not found" });
    res.json({ message: "Room deleted" });
});

/* ---------- GALLERY PHOTOS (Feature 8) ---------- */

router.post("/hotels/:id/images", async (req, res) => {
    const imageUrl = cleanText(req.body.image_url, 255);
    const caption = cleanText(req.body.caption, 150);

    if (!imageUrl || !IMAGE_PATTERN.test(imageUrl)) {
        return res.status(400).json({ message: "Image must start with images/ or http(s)://" });
    }
    if (caption === null) return res.status(400).json({ message: "Caption is too long" });

    const [hotels] = await pool.query("SELECT id FROM hotels WHERE id = ?", [req.params.id]);
    if (hotels.length === 0) return res.status(404).json({ message: "Hotel not found" });

    const [[{ next }]] = await pool.query(
        "SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM hotel_images WHERE hotel_id = ?",
        [req.params.id]
    );

    const [result] = await pool.query(
        "INSERT INTO hotel_images (hotel_id, image_url, caption, sort_order) VALUES (?, ?, ?, ?)",
        [req.params.id, imageUrl, caption || null, next]
    );
    res.status(201).json({ message: "Photo added", id: result.insertId });
});

router.delete("/images/:id", async (req, res) => {
    const [result] = await pool.query("DELETE FROM hotel_images WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Photo not found" });
    res.json({ message: "Photo deleted" });
});

module.exports = router;
