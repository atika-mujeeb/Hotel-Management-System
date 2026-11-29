const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Reviews ORDER BY Review_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Reviews WHERE Review_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Review not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { guest_id, booking_id, rating, comment, review_date } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Reviews (Guest_ID, Booking_ID, Rating, Comment, Review_Date) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [guest_id, booking_id, rating, comment, review_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { guest_id, booking_id, rating, comment, review_date } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Reviews SET Guest_ID=$1, Booking_ID=$2, Rating=$3, Comment=$4, Review_Date=$5 WHERE Review_ID=$6 RETURNING *`,
      [guest_id, booking_id, rating, comment, review_date, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Review not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Reviews WHERE Review_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Review not found' });
    res.json({ message: 'Review deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
