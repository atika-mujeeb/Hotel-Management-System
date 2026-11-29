const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Rooms ORDER BY Room_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Rooms WHERE Room_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { room_number, floor, roomtype_id, amenity_id, status } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Rooms (Room_Number, Floor, RoomType_ID, Amenity_ID, Status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [room_number, floor, roomtype_id, amenity_id, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { room_number, floor, roomtype_id, amenity_id, status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Rooms SET Room_Number=$1, Floor=$2, RoomType_ID=$3, Amenity_ID=$4, Status=$5 WHERE Room_ID=$6 RETURNING *`,
      [room_number, floor, roomtype_id, amenity_id, status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Rooms WHERE Room_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room not found' });
    res.json({ message: 'Room deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
