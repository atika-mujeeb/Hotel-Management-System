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
database/   PostgreSQL schema (schema.sql)
frontend/   Dashboard (served by the backend)
docs/       ERD, class diagram, project report, screenshots
```

## Screenshots

### Dashboard
![Dashboard overview](docs/dashboard-screenshots/2.jpeg)

### Analytics & Charts
![Revenue and bookings by room type](docs/dashboard-screenshots/3.jpeg)
![Room status and booking trend](docs/dashboard-screenshots/4.jpeg)
![Staff by department and top services](docs/dashboard-screenshots/5.jpeg)
![Loyalty program members](docs/dashboard-screenshots/6.jpeg)

### Data Management (CRUD)
![Rooms table](docs/dashboard-screenshots/7.jpeg)
![Bookings table](docs/dashboard-screenshots/8.jpeg)
![Edit room form](docs/dashboard-screenshots/11.jpeg)
![Add new payment form](docs/dashboard-screenshots/13.jpeg)

## Getting Started
1. Clone the repo
   ```bash
   git clone https://github.com/atika-mujeeb/Hotel-Management-System.git
   cd Hotel-Management-System/backend
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Create the database tables by running `database/schema.sql` on your PostgreSQL / Neon database (Neon: SQL Editor → paste the file → Run)
4. Create a `.env` file (copy from `.env.example`) and add your PostgreSQL connection string
   ```
   DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
   PORT=5000
   ```
5. Start the server
   ```bash
   npm start
   ```
6. Open http://localhost:5000

## API Overview
Base URL: `http://localhost:5000/api`

`/guests`, `/rooms`, `/roomtypes`, `/amenities`, `/bookings`, `/payments`, `/invoices`, `/services`, `/bookingservices`, `/reviews`, `/staff`, `/shifts`, `/departments`, `/maintenance`, `/discounts`, `/loyalty`, `/analytics`

## Documentation
- ERD: `docs/ERD_Diagram.png`
- Class diagram: `docs/Class_Diagram.png`
- Full report: `docs/Hotel_Management_Report.pdf`
- Screenshots: `docs/dashboard-screenshots/` and `docs/api-testing-screenshots/`
