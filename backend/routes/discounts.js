const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Discounts_Promotions ORDER BY Promo_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Discounts_Promotions WHERE Promo_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Discounts Promotion not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { booking_id, code, discount_percent, valid_from, valid_to } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Discounts_Promotions (Booking_ID, Code, Discount_Percent, Valid_From, Valid_To) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [booking_id, code, discount_percent, valid_from, valid_to]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { booking_id, code, discount_percent, valid_from, valid_to } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Discounts_Promotions SET Booking_ID=$1, Code=$2, Discount_Percent=$3, Valid_From=$4, Valid_To=$5 WHERE Promo_ID=$6 RETURNING *`,
      [booking_id, code, discount_percent, valid_from, valid_to, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Discounts Promotion not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Discounts_Promotions WHERE Promo_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Discounts Promotion not found' });
    res.json({ message: 'Discounts Promotion deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
