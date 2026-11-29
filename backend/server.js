const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/api/departments', require('./routes/departments'));
app.use('/api/roomtypes', require('./routes/roomtypes'));
app.use('/api/amenities', require('./routes/amenities'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/guests', require('./routes/guests'));
app.use('/api/staff', require('./routes/staff'));
app.use('/api/shifts', require('./routes/shifts'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/services', require('./routes/services'));
app.use('/api/bookingservices', require('./routes/bookingservices'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/maintenance', require('./routes/maintenance'));
app.use('/api/discounts', require('./routes/discounts'));
app.use('/api/loyalty', require('./routes/loyalty'));
app.use('/api/analytics', require('./routes/analytics'));

app.get('/', (req, res) => {
  res.send('Hotel Management System API is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
