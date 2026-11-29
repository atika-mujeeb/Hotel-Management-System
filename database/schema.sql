-- ============================================================
-- Hotel Management System - Database Schema (PostgreSQL 16)
-- 16 tables for "Beach Luxury Hotel"
-- Run this file on a new PostgreSQL / Neon database before
-- starting the backend:   psql "$DATABASE_URL" -f database/schema.sql
-- ============================================================

-- 1. Departments
CREATE TABLE Departments (
    Department_ID SERIAL PRIMARY KEY,
    Name          VARCHAR(100) NOT NULL UNIQUE
);

-- 2. Room Types
CREATE TABLE Room_Types (
    RoomType_ID   SERIAL PRIMARY KEY,
    Name          VARCHAR(50)   NOT NULL UNIQUE,
    Base_Price    NUMERIC(10,2) NOT NULL CHECK (Base_Price > 0),
    Max_Occupancy INT           NOT NULL CHECK (Max_Occupancy > 0),
    Description   TEXT
);

-- 3. Room Amenities
CREATE TABLE Room_Amenities (
    Amenity_ID  SERIAL PRIMARY KEY,
    Name        VARCHAR(100) NOT NULL,
    Description TEXT
);

-- 4. Rooms
CREATE TABLE Rooms (
    Room_ID     SERIAL PRIMARY KEY,
    Room_Number VARCHAR(10) NOT NULL UNIQUE,
    Floor       INT         NOT NULL,
    RoomType_ID INT         NOT NULL REFERENCES Room_Types(RoomType_ID),
    Amenity_ID  INT         REFERENCES Room_Amenities(Amenity_ID),
    Status      VARCHAR(20) NOT NULL DEFAULT 'Available'
                CHECK (Status IN ('Available', 'Occupied', 'Maintenance', 'Reserved'))
);

-- 5. Guests
CREATE TABLE Guests (
    Guest_ID    SERIAL PRIMARY KEY,
    Name        VARCHAR(100) NOT NULL,
    CNIC        VARCHAR(20)  NOT NULL UNIQUE,
    Phone       VARCHAR(20)  NOT NULL,
    Email       VARCHAR(100),
    Address     TEXT,
    Nationality VARCHAR(50)
);

-- 6. Staff
CREATE TABLE Staff (
    Staff_ID      SERIAL PRIMARY KEY,
    Name          VARCHAR(100)  NOT NULL,
    CNIC          VARCHAR(20)   NOT NULL UNIQUE,
    Phone         VARCHAR(20),
    Hire_Date     DATE          NOT NULL,
    Department_ID INT           NOT NULL REFERENCES Departments(Department_ID),
    Designation   VARCHAR(100),
    Salary        NUMERIC(10,2) CHECK (Salary >= 0)
);

-- 7. Shifts
CREATE TABLE Shifts (
    Shift_ID   SERIAL PRIMARY KEY,
    Staff_ID   INT  NOT NULL REFERENCES Staff(Staff_ID),
    Shift_Date DATE NOT NULL,
    Start_Time TIME NOT NULL,
    End_Time   TIME NOT NULL
);

-- 8. Bookings
CREATE TABLE Bookings (
    Booking_ID     SERIAL PRIMARY KEY,
    Guest_ID       INT  NOT NULL REFERENCES Guests(Guest_ID),
    Room_ID        INT  NOT NULL REFERENCES Rooms(Room_ID),
    CheckIn_Date   DATE NOT NULL,
    CheckOut_Date  DATE NOT NULL,
    Booking_Status VARCHAR(20) NOT NULL DEFAULT 'Confirmed'
                   CHECK (Booking_Status IN ('Confirmed', 'CheckedIn', 'CheckedOut', 'Cancelled')),
    Created_At     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (CheckOut_Date > CheckIn_Date)
);

-- 9. Payments
CREATE TABLE Payments (
    Payment_ID     SERIAL PRIMARY KEY,
    Booking_ID     INT           NOT NULL REFERENCES Bookings(Booking_ID),
    Amount         NUMERIC(10,2) NOT NULL CHECK (Amount > 0),
    Payment_Date   DATE          DEFAULT CURRENT_DATE,
    Payment_Method VARCHAR(20)   NOT NULL
                   CHECK (Payment_Method IN ('Cash', 'Card', 'Online', 'BankTransfer', 'Bank Transfer')),
    Status         VARCHAR(20)   NOT NULL DEFAULT 'Pending'
                   CHECK (Status IN ('Completed', 'Paid', 'Pending', 'Refunded'))
);

-- 10. Invoices (one invoice per booking)
CREATE TABLE Invoices (
    Invoice_ID   SERIAL PRIMARY KEY,
    Booking_ID   INT           NOT NULL UNIQUE REFERENCES Bookings(Booking_ID),
    Total_Amount NUMERIC(10,2) NOT NULL CHECK (Total_Amount >= 0),
    Tax          NUMERIC(10,2) DEFAULT 0,
    Discount     NUMERIC(10,2) DEFAULT 0,
    Issue_Date   DATE          DEFAULT CURRENT_DATE
);

-- 11. Services
CREATE TABLE Services (
    Service_ID  SERIAL PRIMARY KEY,
    Name        VARCHAR(100)  NOT NULL UNIQUE,
    Price       NUMERIC(10,2) NOT NULL CHECK (Price >= 0),
    Description TEXT
);

-- 12. Booking Services (many-to-many: Bookings <-> Services)
CREATE TABLE Booking_Services (
    BookingService_ID SERIAL PRIMARY KEY,
    Booking_ID        INT           NOT NULL REFERENCES Bookings(Booking_ID),
    Service_ID        INT           NOT NULL REFERENCES Services(Service_ID),
    Quantity          INT           NOT NULL DEFAULT 1 CHECK (Quantity > 0),
    Total_Price       NUMERIC(10,2) NOT NULL CHECK (Total_Price >= 0)
);

-- 13. Reviews
CREATE TABLE Reviews (
    Review_ID   SERIAL PRIMARY KEY,
    Guest_ID    INT  NOT NULL REFERENCES Guests(Guest_ID),
    Booking_ID  INT  NOT NULL REFERENCES Bookings(Booking_ID),
    Rating      INT  NOT NULL CHECK (Rating BETWEEN 1 AND 5),
    Comment     TEXT,
    Review_Date DATE DEFAULT CURRENT_DATE
);

-- 14. Maintenance Requests
CREATE TABLE Maintenance_Requests (
    Request_ID        SERIAL PRIMARY KEY,
    Room_ID           INT  NOT NULL REFERENCES Rooms(Room_ID),
    Staff_ID          INT  REFERENCES Staff(Staff_ID),
    Issue_Description TEXT NOT NULL,
    Status            VARCHAR(20) NOT NULL DEFAULT 'Open'
                      CHECK (Status IN ('Open', 'In Progress', 'Resolved')),
    Reported_Date     DATE DEFAULT CURRENT_DATE
);

-- 15. Discounts & Promotions
CREATE TABLE Discounts_Promotions (
    Promo_ID         SERIAL PRIMARY KEY,
    Booking_ID       INT          REFERENCES Bookings(Booking_ID),
    Code             VARCHAR(30)  NOT NULL UNIQUE,
    Discount_Percent NUMERIC(5,2) NOT NULL CHECK (Discount_Percent BETWEEN 0 AND 100),
    Valid_From       DATE NOT NULL,
    Valid_To         DATE NOT NULL,
    CHECK (Valid_To >= Valid_From)
);

-- 16. Loyalty Program (one account per guest)
CREATE TABLE Loyalty_Program (
    Loyalty_ID    SERIAL PRIMARY KEY,
    Guest_ID      INT         NOT NULL UNIQUE REFERENCES Guests(Guest_ID),
    Tier          VARCHAR(20) NOT NULL DEFAULT 'Bronze'
                  CHECK (Tier IN ('Bronze', 'Silver', 'Gold', 'Platinum')),
    Points        INT         NOT NULL DEFAULT 0 CHECK (Points >= 0),
    Enrolled_Date DATE        DEFAULT CURRENT_DATE
);
