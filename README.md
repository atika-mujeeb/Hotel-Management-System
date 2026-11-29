# Hotel Management System

A full-stack Hotel Management System built as a DBMS course project. It provides a REST API (Node.js + Express) on top of a PostgreSQL database (Neon), along with a simple dashboard frontend.

## Features
- CRUD APIs for Guests, Rooms, Room Types, Amenities, Bookings, Payments, Invoices, Services, Reviews, Staff, Departments, Shifts, Maintenance, Discounts and Loyalty
- Analytics endpoints (summary cards, revenue chart, room type chart)
- Dashboard frontend with Bootstrap and Chart.js

## Tech Stack
- **Backend:** Node.js, Express, pg, dotenv, cors
- **Database:** PostgreSQL (Neon)
- **Frontend:** HTML, CSS, JavaScript, Bootstrap, Chart.js

## Project Structure
```
backend/    Express server, routes, DB connection
frontend/   Dashboard (served by the backend)
docs/       ERD, class diagram, project report, screenshots
```

## Getting Started
1. Clone the repo
   ```bash
   git clone https://github.com/<your-username>/Hotel-Management-System.git
   cd Hotel-Management-System/backend
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Create a `.env` file (copy from `.env.example`) and add your PostgreSQL connection string
   ```
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
   PORT=5000
   ```
4. Start the server
   ```bash
   npm start
   ```
5. Open http://localhost:5000

## API Overview
Base URL: `http://localhost:5000/api`

`/guests`, `/rooms`, `/roomtypes`, `/amenities`, `/bookings`, `/payments`, `/invoices`, `/services`, `/bookingservices`, `/reviews`, `/staff`, `/shifts`, `/departments`, `/maintenance`, `/discounts`, `/loyalty`, `/analytics`

## Documentation
- ERD: `docs/ERD_Diagram.png`
- Class diagram: `docs/Class_Diagram.png`
- Full report: `docs/Hotel_Management_Report.pdf`
- Screenshots: `docs/dashboard-screenshots/` and `docs/api-testing-screenshots/`
