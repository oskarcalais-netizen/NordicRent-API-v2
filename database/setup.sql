CREATE DATABASE IF NOT EXISTS nordicrent_db;

USE nordicrent_db;

-- CREATE APPLICATION USER (DO NOT USE IN ROOT FOLDER!)
CREATE USER IF NOT EXISTS 'nordic_app' @'localhost' IDENTIFIED
WITH
    caching_sha2_password BY 'NordicRent2026!';

GRANT
SELECT,
INSERT
,
UPDATE,
DELETE ON nordicrent_db.* TO 'nordic_app' @'localhost';

FLUSH PRIVILEGES;

-- TABLE: DEPOTS
CREATE TABLE IF NOT EXISTS depots (
    depot_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    location VARCHAR(150) NOT NULL
) ENGINE = InnoDB;

-- TABLE: CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT
) ENGINE = InnoDB;

-- TABLE: EQUIPMENT
CREATE TABLE IF NOT EXISTS equipment (
    equipment_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    serial_number VARCHAR(50) NOT NULL UNIQUE,
    daily_rate DECIMAL(10, 2) NOT NULL CHECK (daily_rate >= 0),
    status ENUM(
        'available',
        'rented',
        'maintenance'
    ) DEFAULT 'available',
    category_id INT NOT NULL,
    depot_id INT NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories (category_id) ON DELETE RESTRICT,
    FOREIGN KEY (depot_id) REFERENCES depots (depot_id) ON DELETE RESTRICT
) ENGINE = InnoDB;

-- TABLE: CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20)
) ENGINE = InnoDB;

-- TABLE: BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    depot_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_dates CHECK (end_date >= start_date),
    FOREIGN KEY (customer_id) REFERENCES customers (customer_id) ON DELETE RESTRICT,
    FOREIGN KEY (depot_id) REFERENCES depots (depot_id) ON DELETE RESTRICT
) ENGINE = InnoDB;

-- TABLE: BOOKING LINES
CREATE TABLE IF NOT EXISTS booking_lines (
    booking_id INT NOT NULL,
    line_number INT NOT NULL,
    equipment_id INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (booking_id, line_number),
    FOREIGN KEY (booking_id) REFERENCES bookings (booking_id) ON DELETE CASCADE,
    FOREIGN KEY (equipment_id) REFERENCES equipment (equipment_id) ON DELETE RESTRICT
) ENGINE = InnoDB;