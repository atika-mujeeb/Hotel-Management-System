const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Payments ORDER BY Payment_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Payments WHERE Payment_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Payment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { booking_id, amount, payment_date, payment_method, status } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Payments (Booking_ID, Amount, Payment_Date, Payment_Method, Status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [booking_id, amount, payment_date, payment_method, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { booking_id, amount, payment_date, payment_method, status } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Payments SET Booking_ID=$1, Amount=$2, Payment_Date=$3, Payment_Method=$4, Status=$5 WHERE Payment_ID=$6 RETURNING *`,
      [booking_id, amount, payment_date, payment_method, status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Payment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Payments WHERE Payment_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Payment not found' });
    res.json({ message: 'Payment deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
