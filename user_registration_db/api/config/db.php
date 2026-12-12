<?php
// api/config/db.php
// Supports BOTH MySQL (intern_db) and SQLite fallback (users.db) with user_registration table!

class Database {
    private $host = "localhost";
    private $db_name = "intern_db";
    private $username = "root";
    private $password = "YOUR_DB_PASSWORD";
    public $conn;
    public $driver = "mysql";

    public function getConnection() {
        $this->conn = null;

        try {
            $dsn = "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];
            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
            $this->driver = "mysql";
            $this->ensureTablesMySQL();
        } catch (PDOException $e) {
            // Fallback to local SQLite users.db if MySQL is not running
            try {
                $sqlitePath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . "users.db";
                $this->conn = new PDO("sqlite:" . $sqlitePath, null, null, [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]);
                $this->driver = "sqlite";
                $this->ensureTablesSQLite();
            } catch (PDOException $e2) {
                http_response_code(500);
                echo json_encode([
                    "status" => "error",
                    "message" => "Database connection error: " . $e2->getMessage()
                ]);
                exit();
            }
        }

        return $this->conn;
    }

    private function ensureTablesMySQL() {
        $sql = "CREATE TABLE IF NOT EXISTS user_registration (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            user_id VARCHAR(100) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            mentor VARCHAR(60) DEFAULT 'ben10',
            current_era INT DEFAULT 1,
            current_stage VARCHAR(20) DEFAULT '1.1',
            spark_gems INT DEFAULT 545,
            battery_streak INT DEFAULT 90,
            strong_topics TEXT,
            weak_topics TEXT,
            registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
        )";
        $this->conn->exec($sql);

        $sqlUsers = "CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(100) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            phone_number VARCHAR(20) DEFAULT 'N/A',
            password VARCHAR(255) NOT NULL,
            registration_date DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
            account_status ENUM('Active', 'Inactive', 'Pending', 'Suspended') DEFAULT 'Active'
        )";
        $this->conn->exec($sqlUsers);
    }

    private function ensureTablesSQLite() {
        $sql = "CREATE TABLE IF NOT EXISTS user_registration (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            user_id TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            mentor TEXT DEFAULT 'ben10',
            current_era INTEGER DEFAULT 1,
            current_stage TEXT DEFAULT '1.1',
            spark_gems INTEGER DEFAULT 545,
            battery_streak INTEGER DEFAULT 90,
            strong_topics TEXT DEFAULT 'Abacus,Babbage Gears,Telegraph',
            weak_topics TEXT DEFAULT 'Silicon Microchips,Hardware vs Software',
            registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
        )";
        $this->conn->exec($sql);

        $sqlUsers = "CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone_number TEXT DEFAULT 'N/A',
            password TEXT NOT NULL,
            registration_date DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
            account_status TEXT DEFAULT 'Active'
        )";
        $this->conn->exec($sqlUsers);
    }
}
?>