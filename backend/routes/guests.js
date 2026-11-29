const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Guests ORDER BY Guest_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Guests WHERE Guest_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Guest not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { name, cnic, phone, email, address, nationality } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Guests (Name, CNIC, Phone, Email, Address, Nationality) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, cnic, phone, email, address, nationality]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { name, cnic, phone, email, address, nationality } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Guests SET Name=$1, CNIC=$2, Phone=$3, Email=$4, Address=$5, Nationality=$6 WHERE Guest_ID=$7 RETURNING *`,
      [name, cnic, phone, email, address, nationality, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Guest not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Guests WHERE Guest_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Guest not found' });
    res.json({ message: 'Guest deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
