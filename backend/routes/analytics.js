const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/revenue', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COALESCE(SUM(Amount), 0) AS total_revenue FROM Payments WHERE Status = 'Completed'`
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/revenue-by-method', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT Payment_Method, SUM(Amount) AS total
       FROM Payments WHERE Status = 'Completed'
       GROUP BY Payment_Method`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/room-status', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT Status, COUNT(*) AS total FROM Rooms GROUP BY Status`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/bookings-by-roomtype', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT rt.Name AS room_type, COUNT(b.Booking_ID) AS total_bookings
       FROM Bookings b
       JOIN Rooms r ON b.Room_ID = r.Room_ID
       JOIN Room_Types rt ON r.RoomType_ID = rt.RoomType_ID
       GROUP BY rt.Name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/revenue-by-month', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT TO_CHAR(Payment_Date, 'YYYY-MM') AS month, SUM(Amount) AS total_revenue
       FROM Payments
       WHERE Status = 'Completed'
       GROUP BY month
       ORDER BY month`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/bookings-by-month', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT TO_CHAR(CheckIn_Date, 'YYYY-MM') AS month, COUNT(*) AS total_bookings
       FROM Bookings
       GROUP BY month
       ORDER BY month`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/staff-by-department', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.Name AS department, COUNT(s.Staff_ID) AS total_staff
       FROM Staff s
       JOIN Departments d ON s.Department_ID = d.Department_ID
       GROUP BY d.Name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/average-rating', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ROUND(AVG(Rating), 2) AS average_rating FROM Reviews`
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/top-services', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.Name AS service, SUM(bs.Quantity) AS times_booked
       FROM Booking_Services bs
       JOIN Services s ON bs.Service_ID = s.Service_ID
       GROUP BY s.Name
       ORDER BY times_booked DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/loyalty-tiers', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT Tier, COUNT(*) AS total FROM Loyalty_Program GROUP BY Tier`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
