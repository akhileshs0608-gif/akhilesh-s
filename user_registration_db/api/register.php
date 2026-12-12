<?php
// api/register.php
// Connects Figma "Create An Account" (Name, User ID, Password, Confirm Password) directly to user_registration table!

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed. Use POST."]);
    exit();
}

require_once __DIR__ . '/config/db.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);
if (empty($data)) {
    $data = $_POST;
}

// Map Figma fields: Name, User ID, Password, Confirm Password (also compatible with full_name/email)
$name             = trim($data['name'] ?? $data['full_name'] ?? '');
$user_id          = trim($data['user_id'] ?? $data['email'] ?? '');
$password         = $data['password'] ?? '';
$confirm_password = $data['confirm_password'] ?? $password;
$mentor           = trim($data['mentor'] ?? 'ben10');
$phone_number     = trim($data['phone_number'] ?? 'FAAI-STUDENT');

if (empty($name) || empty($user_id) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Please fill in Name, User ID, and Password."
    ]);
    exit();
}

if ($password !== $confirm_password) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Password and Confirm Password do not match!"
    ]);
    exit();
}

try {
    // 1. Check if user_id already exists in user_registration table
    $check = $db->prepare("SELECT id FROM user_registration WHERE user_id = :user_id LIMIT 1");
    $check->execute([":user_id" => $user_id]);
    if ($check->fetch()) {
        http_response_code(409);
        echo json_encode([
            "status" => "error",
            "message" => "This User ID ($user_id) is already registered in user_registration!"
        ]);
        exit();
    }

    $password_hash = password_hash($password, PASSWORD_BCRYPT);
    $strong_default = "Abacus,Babbage Gears,Telegraph";
    $weak_default   = "Silicon Microchips,Hardware vs Software";

    // 2. Insert into user_registration table
    $ins = $db->prepare("INSERT INTO user_registration (name, user_id, password, mentor, current_era, current_stage, spark_gems, battery_streak, strong_topics, weak_topics)
                         VALUES (:name, :user_id, :password, :mentor, 1, '1.1', 545, 90, :strong, :weak)");
    $ins->execute([
        ":name"     => $name,
        ":user_id"  => $user_id,
        ":password" => $password_hash,
        ":mentor"   => $mentor,
        ":strong"   => $strong_default,
        ":weak"     => $weak_default
    ]);
    $new_id = $db->lastInsertId();

    // 3. Also sync into users table for backward compatibility
    try {
        $insUsers = $db->prepare("INSERT INTO users (full_name, email, phone_number, password, account_status)
                                  VALUES (:full_name, :email, :phone, :password, 'Active')");
        $insUsers->execute([
            ":full_name" => $name,
            ":email"     => $user_id,
            ":phone"     => $phone_number,
            ":password"  => $password_hash
        ]);
    } catch (Exception $ignore) {}

    http_response_code(201);
    echo json_encode([
        "status" => "success",
        "message" => "Account created in user_registration table!",
        "table" => "user_registration",
        "driver" => $database->driver,
        "data" => [
            "id"             => (int)$new_id,
            "name"           => $name,
            "user_id"        => $user_id,
            "mentor"         => $mentor,
            "spark_gems"     => 545,
            "battery_streak" => 90
        ]
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error",
        "message" => "Database error: " . $e->getMessage()
    ]);
}
?>