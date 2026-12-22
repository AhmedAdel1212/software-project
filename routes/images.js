

const express = require("express");
const pool = require("../db");

const router = express.Router();

router.get("/hotels/:id/images", async (req, res) => {
    const [images] = await pool.query(
        `SELECT id, image_url, caption
         FROM hotel_images
         WHERE hotel_id = ?
         ORDER BY sort_order ASC, id ASC`,
        [req.params.id]
    );
    res.json(images);
});

module.exports = router;
