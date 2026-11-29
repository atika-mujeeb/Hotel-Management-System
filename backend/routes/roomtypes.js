const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Room_Types ORDER BY RoomType_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Room_Types WHERE RoomType_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room Type not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { name, base_price, max_occupancy, description } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Room_Types (Name, Base_Price, Max_Occupancy, Description) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, base_price, max_occupancy, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { name, base_price, max_occupancy, description } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Room_Types SET Name=$1, Base_Price=$2, Max_Occupancy=$3, Description=$4 WHERE RoomType_ID=$5 RETURNING *`,
      [name, base_price, max_occupancy, description, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room Type not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Room_Types WHERE RoomType_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Room Type not found' });
    res.json({ message: 'Room Type deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
