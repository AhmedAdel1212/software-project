function bookedRoomSql(roomColumn) {
    return `EXISTS (
        SELECT 1 FROM reservations res
        WHERE res.room_id = ${roomColumn}
          AND res.status <> 'Cancelled'
          AND res.check_in < ?
          AND res.check_out > ?
    )`;
}

async function isRoomBooked(db, roomId, checkIn, checkOut) {
    const [rows] = await db.query(
        `SELECT id FROM reservations
         WHERE room_id = ?
           AND status <> 'Cancelled'
           AND check_in < ?
           AND check_out > ?
         LIMIT 1`,
        [roomId, checkOut, checkIn]
    );
    return rows.length > 0;
}

module.exports = { bookedRoomSql, isRoomBooked };
