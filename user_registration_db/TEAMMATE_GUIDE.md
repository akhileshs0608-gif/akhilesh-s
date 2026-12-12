# Complete Intern Guide: User Registration Table & PHP REST API

This comprehensive guide contains the complete workflow, code, and troubleshooting steps so any teammate can replicate the entire task in minutes.

---

## Part 1: MySQL Database Setup

### 1. Connect to MySQL Command Line
Open PowerShell or MySQL Command Line Client:
```powershell
& "C:\Program Files\MySQL\MySQL Server 9.1\bin\mysql.exe" -u root -p
```
*(Enter your MySQL root password when prompted)*.

### 2. Create the Database & Table
```sql
CREATE DATABASE IF NOT EXISTS intern_db;
USE intern_db;

CREATE TABLE IF NOT EXISTS users (
    user_id           INT AUTO_INCREMENT PRIMARY KEY,
    full_name         VARCHAR(100) NOT NULL,
    email             VARCHAR(255) NOT NULL UNIQUE,
    phone_number      VARCHAR(20) NOT NULL,
    password          VARCHAR(255) NOT NULL,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    account_status    ENUM('Active', 'Inactive', 'Pending', 'Suspended') DEFAULT 'Active'
);
```

### 3. Check Schema & Table Records
```sql
DESCRIBE users;
SELECT * FROM users;
```

> **Tip for Table Alignment in Terminal:**
> If long password hashes make the table wrap across lines, run:
> ```sql
> SELECT user_id, full_name, email, phone_number, LEFT(password, 10) AS password, registration_date, account_status FROM users;
> ```

---

## Part 2: Backend REST API Setup (PHP)

### 1. Create Project Folder
```powershell
mkdir C:\user_api
cd C:\user_api
```

### 2. File: `db.php` (Database Connection)
```php
<?php
$host = "localhost";
$db_name = "intern_db";
$username = "root";
$password = "YOUR_DB_PASSWORD"; // Your MySQL password

try {
    $conn = new PDO("mysql:host=$host;dbname=$db_name;charset=utf8mb4", $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database connection failed: " . $e->getMessage()]);
    exit();
}
?>
```

### 3. File: `register.php` (User Registration API)
```php
<?php
header("Content-Type: application/json; charset=UTF-8");
require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['full_name']) || empty($data['email']) || empty($data['phone_number']) || empty($data['password'])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "All fields are required!"]);
    exit();
}

$full_name      = $data['full_name'];
$email          = $data['email'];
$phone_number   = $data['phone_number'];
$password_hash  = password_hash($data['password'], PASSWORD_BCRYPT);
$account_status = !empty($data['account_status']) ? $data['account_status'] : 'Active';

try {
    $check = $conn->prepare("SELECT user_id FROM users WHERE email = ?");
    $check->execute([$email]);
    if ($check->rowCount() > 0) {
        http_response_code(409);
        echo json_encode(["status" => "error", "message" => "Email already registered!"]);
        exit();
    }

    $sql = "INSERT INTO users (full_name, email, phone_number, password, account_status) VALUES (?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->execute([$full_name, $email, $phone_number, $password_hash, $account_status]);

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "User registered successfully!",
        "user_id" => (int)$conn->lastInsertId()
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
```

### 4. File: `update.php` (User Update API)
```php
<?php
header("Content-Type: application/json; charset=UTF-8");
require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

if (empty($data['user_id'])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "user_id is required!"]);
    exit();
}

$user_id = $data['user_id'];

try {
    $check = $conn->prepare("SELECT user_id FROM users WHERE user_id = ?");
    $check->execute([$user_id]);
    if ($check->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "User not found!"]);
        exit();
    }

    $sql = "UPDATE users SET 
            full_name = COALESCE(?, full_name),
            email = COALESCE(?, email),
            phone_number = COALESCE(?, phone_number),
            account_status = COALESCE(?, account_status)
            WHERE user_id = ?";

    $stmt = $conn->prepare($sql);
    $stmt->execute([
        $data['full_name'] ?? null,
        $data['email'] ?? null,
        $data['phone_number'] ?? null,
        $data['account_status'] ?? null,
        $user_id
    ]);

    http_response_code(200);
    echo json_encode(["status" => "success", "message" => "User updated successfully!"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>
```

### 5. File: `users.php` (View All Users API)
```php
<?php
header("Content-Type: application/json; charset=UTF-8");
require_once 'db.php';

$stmt = $conn->query("SELECT user_id, full_name, email, phone_number, registration_date, account_status FROM users");
$users = $stmt->fetchAll();

echo json_encode(["status" => "success", "total" => count($users), "data" => $users], JSON_PRETTY_PRINT);
?>
```

---

## Part 3: Run the Server

Start PHP with the MySQL PDO driver enabled:
```powershell
cd C:\user_api
php -d extension_dir="C:\Users\deepa\AppData\Local\Microsoft\WinGet\Packages\PHP.PHP.8.3_Microsoft.Winget.Source_8wekyb3d8bbwe\ext" -d extension=pdo_mysql -S localhost:8000
```

---

## Part 4: Testing in Postman

### Test 1: User Registration
* **Method:** `POST`
* **URL:** `http://localhost:8000/register.php`
* **Body (raw → JSON):**
  ```json
  {
    "full_name": "Arun Kumar",
    "email": "arun.kumar@example.com",
    "phone_number": "+91-9876543210",
    "password": "SecurePassword@123",
    "account_status": "Active"
  }
  ```
* **Expected Result:** `201 Created`

### Test 2: User Update
* **Method:** `POST`
* **URL:** `http://localhost:8000/update.php`
* **Body (raw → JSON):**
  ```json
  {
    "user_id": 1,
    "full_name": "Arun Kumar (Updated)",
    "phone_number": "+91-9988776655",
    "account_status": "Active"
  }
  ```
* **Expected Result:** `200 OK`

### Test 3: View All Users (Browser or Postman)
* **Method:** `GET`
* **URL:** `http://localhost:8000/users.php`
* **Expected Result:** `200 OK` with JSON array of users.

---

## Part 5: Common Troubleshooting
1. **"Database connection failed / could not find driver":**
   Make sure you start PHP with `-d extension=pdo_mysql` and the path to `ext/`.
2. **"Email already registered!":**
   Change the email in your JSON payload to a new unique address.
3. **Forgotten MySQL Root Password:**
   Stop the service (`net stop MySQL91`), run `mysqld` with `--init-file` containing `ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';`, then restart the service.
