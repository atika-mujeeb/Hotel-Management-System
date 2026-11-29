const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Maintenance_Requests ORDER BY Request_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Maintenance_Requests WHERE Request_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Maintenance Request not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { room_id, staff_id, issue_description, status, reported_date } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Maintenance_Requests (Room_ID, Staff_ID, Issue_Description, Status, Reported_Date) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [room_id, staff_id, issue_description, status, reported_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { room_id, staff_id, issue_description, status, reported_date } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Maintenance_Requests SET Room_ID=$1, Staff_ID=$2, Issue_Description=$3, Status=$4, Reported_Date=$5 WHERE Request_ID=$6 RETURNING *`,
      [room_id, staff_id, issue_description, status, reported_date, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Maintenance Request not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Maintenance_Requests WHERE Request_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Maintenance Request not found' });
    res.json({ message: 'Maintenance Request deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
