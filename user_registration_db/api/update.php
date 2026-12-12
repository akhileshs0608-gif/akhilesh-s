<?php
// api/update.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: PUT, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Allow both PUT and POST for convenience in Postman
if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        "status" => "error",
        "message" => "Method not allowed. Use PUT or POST."
    ]);
    exit();
}

require_once __DIR__ . '/config/db.php';

$database = new Database();
$db = $database->getConnection();

// Parse JSON payload
$data = json_decode(file_get_contents("php://input"), true);

// If form-data or x-www-form-urlencoded was sent
if (empty($data)) {
    $data = $_POST;
}

// user_id is mandatory to identify the user
if (empty($data['user_id'])) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Missing required field: 'user_id' is required to update a user."
    ]);
    exit();
}

$user_id = (int)$data['user_id'];

try {
    // 1. Verify user exists
    $check_query = "SELECT user_id, full_name, email, phone_number, account_status, registration_date 
                    FROM users WHERE user_id = :user_id LIMIT 1";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
    $check_stmt->execute();

    if ($check_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            "status" => "error",
            "message" => "User with ID {$user_id} not found."
        ]);
        exit();
    }

    $current_user = $check_stmt->fetch();

    // 2. Build dynamic update query
    $fields_to_update = [];
    $params = [":user_id" => $user_id];

    // full_name
    if (!empty($data['full_name'])) {
        $fields_to_update[] = "full_name = :full_name";
        $params[":full_name"] = trim($data['full_name']);
    }

    // email
    if (!empty($data['email'])) {
        $new_email = trim($data['email']);
        if (!filter_var($new_email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode([
                "status" => "error",
                "message" => "Invalid email format."
            ]);
            exit();
        }

        // Check if another user already has this email
        $dup_query = "SELECT user_id FROM users WHERE email = :email AND user_id != :user_id LIMIT 1";
        $dup_stmt = $db->prepare($dup_query);
        $dup_stmt->bindParam(":email", $new_email);
        $dup_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        $dup_stmt->execute();

        if ($dup_stmt->rowCount() > 0) {
            http_response_code(409);
            echo json_encode([
                "status" => "error",
                "message" => "Email address is already in use by another account."
            ]);
            exit();
        }

        $fields_to_update[] = "email = :email";
        $params[":email"] = $new_email;
    }

    // phone_number
    if (!empty($data['phone_number'])) {
        $fields_to_update[] = "phone_number = :phone_number";
        $params[":phone_number"] = trim($data['phone_number']);
    }

    // password
    if (!empty($data['password'])) {
        $fields_to_update[] = "password = :password";
        $params[":password"] = password_hash($data['password'], PASSWORD_BCRYPT);
    }

    // account_status
    if (!empty($data['account_status'])) {
        $status = trim($data['account_status']);
        $allowed_statuses = ['Active', 'Inactive', 'Pending', 'Suspended'];
        if (!in_array($status, $allowed_statuses)) {
            http_response_code(400);
            echo json_encode([
                "status" => "error",
                "message" => "Invalid account_status. Allowed values: " . implode(", ", $allowed_statuses)
            ]);
            exit();
        }
        $fields_to_update[] = "account_status = :account_status";
        $params[":account_status"] = $status;
    }

    // Check if any fields were provided to update
    if (empty($fields_to_update)) {
        http_response_code(400);
        echo json_encode([
            "status" => "error",
            "message" => "No valid fields provided to update (options: full_name, email, phone_number, password, account_status)."
        ]);
        exit();
    }

    // 3. Execute update
    $update_sql = "UPDATE users SET " . implode(", ", $fields_to_update) . " WHERE user_id = :user_id";
    $update_stmt = $db->prepare($update_sql);

    foreach ($params as $param_name => $param_value) {
        $update_stmt->bindValue($param_name, $param_value);
    }

    if ($update_stmt->execute()) {
        // Fetch the fresh updated record
        $fetch_stmt = $db->prepare("SELECT user_id, full_name, email, phone_number, registration_date, account_status FROM users WHERE user_id = :user_id");
        $fetch_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        $fetch_stmt->execute();
        $updated_data = $fetch_stmt->fetch();

        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "message" => "User updated successfully.",
            "data" => $updated_data
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Failed to update user."
        ]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Database error: " . $e->getMessage()
    ]);
}
?>
