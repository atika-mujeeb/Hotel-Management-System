const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Staff ORDER BY Staff_ID');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM Staff WHERE Staff_ID = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Staff not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { name, cnic, phone, hire_date, department_id, designation, salary } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO Staff (Name, CNIC, Phone, Hire_Date, Department_ID, Designation, Salary) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, cnic, phone, hire_date, department_id, designation, salary]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { name, cnic, phone, hire_date, department_id, designation, salary } = req.body;
  try {
    const result = await pool.query(
      `UPDATE Staff SET Name=$1, CNIC=$2, Phone=$3, Hire_Date=$4, Department_ID=$5, Designation=$6, Salary=$7 WHERE Staff_ID=$8 RETURNING *`,
      [name, cnic, phone, hire_date, department_id, designation, salary, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Staff not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM Staff WHERE Staff_ID=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Staff not found' });
    res.json({ message: 'Staff deleted', deleted: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
