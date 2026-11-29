const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Invoices ORDER BY Invoice_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Invoices WHERE Invoice_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Invoice not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { booking_id, total_amount, tax, discount, issue_date } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Invoices (Booking_ID, Total_Amount, Tax, Discount, Issue_Date) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [booking_id, total_amount, tax, discount, issue_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { booking_id, total_amount, tax, discount, issue_date } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Invoices SET Booking_ID=$1, Total_Amount=$2, Tax=$3, Discount=$4, Issue_Date=$5 WHERE Invoice_ID=$6 RETURNING *`,
      [booking_id, total_amount, tax, discount, issue_date, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Invoice not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Invoices WHERE Invoice_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ message: 'Invoice deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
