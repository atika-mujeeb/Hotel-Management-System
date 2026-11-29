const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Loyalty_Program ORDER BY Loyalty_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Loyalty_Program WHERE Loyalty_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Loyalty Program not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { guest_id, tier, points, enrolled_date } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Loyalty_Program (Guest_ID, Tier, Points, Enrolled_Date) VALUES ($1, $2, $3, $4) RETURNING *`,
      [guest_id, tier, points, enrolled_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { guest_id, tier, points, enrolled_date } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Loyalty_Program SET Guest_ID=$1, Tier=$2, Points=$3, Enrolled_Date=$4 WHERE Loyalty_ID=$5 RETURNING *`,
      [guest_id, tier, points, enrolled_date, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Loyalty Program not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Loyalty_Program WHERE Loyalty_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Loyalty Program not found' });
    res.json({ message: 'Loyalty Program deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
