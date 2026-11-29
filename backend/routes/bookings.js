const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Bookings ORDER BY Booking_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Bookings WHERE Booking_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { guest_id, room_id, checkin_date, checkout_date, booking_status } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Bookings (Guest_ID, Room_ID, CheckIn_Date, CheckOut_Date, Booking_Status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [guest_id, room_id, checkin_date, checkout_date, booking_status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { guest_id, room_id, checkin_date, checkout_date, booking_status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Bookings SET Guest_ID=$1, Room_ID=$2, CheckIn_Date=$3, CheckOut_Date=$4, Booking_Status=$5 WHERE Booking_ID=$6 RETURNING *`,
      [guest_id, room_id, checkin_date, checkout_date, booking_status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Bookings WHERE Booking_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking not found' });
    res.json({ message: 'Booking deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
