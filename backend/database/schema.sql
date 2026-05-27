-- FastBox Mystery Delivery System - Database Schema
-- Run this file to initialize the MySQL database

CREATE DATABASE IF NOT EXISTS fastbox_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fastbox_db;

-- ============================================================
-- Table: warehouses
-- Stores warehouse locations parsed from JSON input
-- ============================================================
CREATE TABLE IF NOT EXISTS warehouses (
    id VARCHAR(20) PRIMARY KEY,
    x FLOAT NOT NULL,
    y FLOAT NOT NULL,
    session_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Table: agents
-- Stores delivery agent starting locations
-- ============================================================
CREATE TABLE IF NOT EXISTS agents (
    id VARCHAR(20) NOT NULL,
    x FLOAT NOT NULL,
    y FLOAT NOT NULL,
    session_id VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, session_id)
);

-- ============================================================
-- Table: packages
-- Stores package details including warehouse and destination
-- ============================================================
CREATE TABLE IF NOT EXISTS packages (
    id VARCHAR(20) NOT NULL,
    warehouse_id VARCHAR(20) NOT NULL,
    dest_x FLOAT NOT NULL,
    dest_y FLOAT NOT NULL,
    session_id VARCHAR(36) NOT NULL,
    assigned_agent VARCHAR(20),
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, session_id)
);

-- ============================================================
-- Table: deliveries
-- Stores per-delivery distance calculations
-- ============================================================
CREATE TABLE IF NOT EXISTS deliveries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL,
    package_id VARCHAR(20) NOT NULL,
    agent_id VARCHAR(20) NOT NULL,
    warehouse_id VARCHAR(20) NOT NULL,
    pickup_distance FLOAT NOT NULL,
    delivery_distance FLOAT NOT NULL,
    total_distance FLOAT NOT NULL,
    delay_seconds INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Table: reports
-- Stores per-session simulation summary reports
-- ============================================================
CREATE TABLE IF NOT EXISTS reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL UNIQUE,
    filename VARCHAR(255),
    total_packages INT DEFAULT 0,
    total_delivered INT DEFAULT 0,
    best_agent VARCHAR(20),
    report_data JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Sample insert queries (base case data)
-- ============================================================
-- INSERT INTO warehouses (id, x, y, session_id) VALUES ('W1', 0, 0, 'sample-session');
-- INSERT INTO agents (id, x, y, session_id) VALUES ('A1', 5, 5, 'sample-session');
-- INSERT INTO packages (id, warehouse_id, dest_x, dest_y, session_id) VALUES ('P1', 'W1', 30, 40, 'sample-session');
