const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Booking_Services ORDER BY BookingService_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Booking_Services WHERE BookingService_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking Service not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { booking_id, service_id, quantity, total_price } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Booking_Services (Booking_ID, Service_ID, Quantity, Total_Price) VALUES ($1, $2, $3, $4) RETURNING *`,
      [booking_id, service_id, quantity, total_price]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { booking_id, service_id, quantity, total_price } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Booking_Services SET Booking_ID=$1, Service_ID=$2, Quantity=$3, Total_Price=$4 WHERE BookingService_ID=$5 RETURNING *`,
      [booking_id, service_id, quantity, total_price, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking Service not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Booking_Services WHERE BookingService_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Booking Service not found' });
    res.json({ message: 'Booking Service deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
