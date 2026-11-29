const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Shifts ORDER BY Shift_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Shifts WHERE Shift_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Shift not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { staff_id, shift_date, start_time, end_time } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Shifts (Staff_ID, Shift_Date, Start_Time, End_Time) VALUES ($1, $2, $3, $4) RETURNING *`,
      [staff_id, shift_date, start_time, end_time]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { staff_id, shift_date, start_time, end_time } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Shifts SET Staff_ID=$1, Shift_Date=$2, Start_Time=$3, End_Time=$4 WHERE Shift_ID=$5 RETURNING *`,
      [staff_id, shift_date, start_time, end_time, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Shift not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Shifts WHERE Shift_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Shift not found' });
    res.json({ message: 'Shift deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
