<?php
// api/login.php
// Connects Figma "LOGIN" (user id/email, Password) to user_registration table (and users table fallback)!

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/config/db.php';

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"), true);
if (empty($data)) {
    $data = $_POST;
}

$identifier = trim($data['identifier'] ?? $data['user_id'] ?? $data['email'] ?? '');
$password   = $data['password'] ?? '';

if (empty($identifier) || empty($password)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "User ID/Email and Password are required!"]);
    exit();
}

try {
    // 1. Check user_registration table first
    $stmt = $db->prepare("SELECT * FROM user_registration WHERE user_id = :uid OR name = :uname LIMIT 1");
    $stmt->execute([":uid" => $identifier, ":uname" => $identifier]);
    $user = $stmt->fetch();

    if ($user) {
        $matches = password_verify($password, $user['password']) || ($password === $user['password']);
        if (!$matches) {
            http_response_code(401);
            echo json_encode(["status" => "error", "message" => "Incorrect password for User ID '$identifier'!"]);
            exit();
        }
        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "message" => "Login verified from user_registration table!",
            "table"  => "user_registration",
            "user"   => [
                "id"             => (int)$user['id'],
                "name"           => $user['name'],
                "user_id"        => $user['user_id'],
                "mentor"         => $user['mentor'] ?? 'ben10',
                "current_era"    => (int)($user['current_era'] ?? 1),
                "current_stage"  => $user['current_stage'] ?? '1.1',
                "spark_gems"     => (int)($user['spark_gems'] ?? 545),
                "battery_streak" => (int)($user['battery_streak'] ?? 90),
                "strong_topics"  => $user['strong_topics'] ?? 'Abacus,Babbage Gears,Telegraph',
                "weak_topics"    => $user['weak_topics'] ?? 'Silicon Microchips,Hardware vs Software'
            ]
        ]);
        exit();
    }

    // 2. Fallback to existing users table
    $stmt2 = $db->prepare("SELECT * FROM users WHERE email = :em OR full_name = :fn LIMIT 1");
    $stmt2->execute([":em" => $identifier, ":fn" => $identifier]);
    $u2 = $stmt2->fetch();

    if ($u2) {
        $matches = password_verify($password, $u2['password']) || ($password === $u2['password']);
        if ($matches) {
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "message" => "Login verified from database!",
                "table"  => "users",
                "user"   => [
                    "id"             => (int)$u2['user_id'],
                    "name"           => $u2['full_name'],
                    "user_id"        => $u2['email'],
                    "mentor"         => "ben10",
                    "current_era"    => 1,
                    "current_stage"  => "1.1",
                    "spark_gems"     => 545,
                    "battery_streak" => 90,
                    "strong_topics"  => "Abacus,Babbage Gears,Telegraph",
                    "weak_topics"    => "Silicon Microchips,Hardware vs Software"
                ]
            ]);
            exit();
        }
    }

    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "No student found in user_registration with User ID '$identifier'!"]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Database error: " . $e->getMessage()]);
}
?>