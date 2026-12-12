-- =======================================================
-- USER REGISTRATION TABLE SCHEMA
-- =======================================================

-- 1. SQLite Schema (Default for local PowerShell execution)
CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone_number TEXT NOT NULL,
    password TEXT NOT NULL,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    account_status TEXT DEFAULT 'Active' CHECK(account_status IN ('Active', 'Inactive', 'Pending', 'Suspended'))
);

-- =======================================================
-- Sample Data Insertion
-- =======================================================
INSERT INTO users (full_name, email, phone_number, password, registration_date, account_status)
VALUES 
    ('John Doe', 'john.doe@example.com', '+1-555-0199', '$2b$12$e8YQJ8o7j...HASHED_PW', '2026-11-04 10:30:00', 'Active'),
    ('Alice Smith', 'alice.smith@example.com', '+1-555-0144', '$2b$12$K1mNx3Pq9...HASHED_PW', '2026-11-04 11:15:22', 'Active'),
    ('Rahul Sharma', 'rahul.sharma@example.com', '+91-9876543210', '$2b$12$M9uVw2Lz7...HASHED_PW', '2026-11-04 12:45:10', 'Pending'),
    ('Emily Davis', 'emily.davis@example.com', '+1-555-0182', '$2b$12$Z4xYc9Rt1...HASHED_PW', '2026-11-04 13:20:05', 'Inactive'),
    ('Carlos Gomez', 'carlos.g@example.com', '+34-612-345678', '$2b$12$W2aBc8Op4...HASHED_PW', '2026-11-04 14:05:40', 'Active'),
    ('Sarah Connor', 'sarah.c@example.com', '+1-555-0173', '$2b$12$T7qEr5Ui6...HASHED_PW', '2026-11-04 15:10:18', 'Suspended');
