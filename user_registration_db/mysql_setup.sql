-- =======================================================
-- FIRST AI ACADEMY (FAAI) - USER_REGISTRATION TABLE
-- Connects to Figma Create Account, Login, Mentor & Era Map
-- =======================================================

CREATE DATABASE IF NOT EXISTS intern_db;
USE intern_db;

-- 1. Create the exact user_registration table matching Figma Create Account fields:
--    Name | User ID | Password | Confirm Password + Chosen Cartoon Mentor & Era Map Progress
CREATE TABLE IF NOT EXISTS user_registration (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    name              VARCHAR(100) NOT NULL,
    user_id           VARCHAR(100) NOT NULL UNIQUE,
    password          VARCHAR(255) NOT NULL,
    mentor            VARCHAR(60) DEFAULT 'ben10',
    current_era       INT DEFAULT 1,
    current_stage     VARCHAR(20) DEFAULT '1.1',
    spark_gems        INT DEFAULT 545,
    battery_streak    INT DEFAULT 90,
    strong_topics     TEXT,
    weak_topics       TEXT,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 2. Seed sample FAAI student accounts
INSERT IGNORE INTO user_registration (name, user_id, password, mentor, current_era, current_stage, spark_gems, battery_streak, strong_topics, weak_topics)
VALUES
    ('Rahul Sharma', 'rahul10', '123456', 'ben10', 2, '2.3', 545, 90, 'Abacus,Babbage Gears,Giant ENIAC', 'Silicon Microchips,Hardware vs Software'),
    ('Aarav Kumar', 'aarav_pika', '123456', 'ash', 1, '1.4', 620, 100, 'Abacus,Telegraph', 'Punch Cards'),
    ('Priya Verma', 'priya_bheem', '123456', 'bheem', 2, '2.1', 490, 85, 'Simple Machines,Steam Engine', 'Digital Pixels'),
    ('Kiran Patel', 'kiran_jackie', '123456', 'jackie', 3, '3.1', 810, 95, 'Microchips,Internet,Strong Passwords', 'Neural Networks');

SELECT * FROM user_registration;
