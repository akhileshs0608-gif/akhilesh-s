<?php
// api/read.php - Complete CRUD: READ Operation

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        "status" => "error",
        "message" => "Method not allowed. Use GET."
    ]);
    exit();
}

require_once __DIR__ . '/config/db.php';

$database = new Database();
$db = $database->getConnection();

// Check if a single user id is requested via ?id= or ?user_id=
$user_id = null;
if (!empty($_GET['id'])) {
    $user_id = (int)$_GET['id'];
} elseif (!empty($_GET['user_id'])) {
    $user_id = (int)$_GET['user_id'];
}

try {
    if ($user_id) {
        // --- READ SINGLE USER ---
        $query = "SELECT user_id, full_name, email, phone_number, registration_date, account_status 
                  FROM users WHERE user_id = :user_id LIMIT 1";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $user = $stmt->fetch();
            http_response_code(200);
            echo json_encode([
                "status" => "success",
                "data"   => $user
            ], JSON_PRETTY_PRINT);
        } else {
            http_response_code(404);
            echo json_encode([
                "status"  => "error",
                "message" => "User with ID {$user_id} not found."
            ]);
        }
    } else {
        // --- READ ALL USERS ---
        $query = "SELECT user_id, full_name, email, phone_number, registration_date, account_status 
                  FROM users ORDER BY user_id ASC";
        $stmt = $db->query($query);
        $users = $stmt->fetchAll();

        http_response_code(200);
        echo json_encode([
            "status"      => "success",
            "total_count" => count($users),
            "data"        => $users
        ], JSON_PRETTY_PRINT);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Database error: " . $e->getMessage()
    ]);
}
?>
