<?php
// api/delete.php - Complete CRUD: DELETE Operation

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: DELETE, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Allow DELETE or POST for testing flexibility
if ($_SERVER['REQUEST_METHOD'] !== 'DELETE' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        "status" => "error",
        "message" => "Method not allowed. Use DELETE or POST."
    ]);
    exit();
}

require_once __DIR__ . '/config/db.php';

$database = new Database();
$db = $database->getConnection();

// Parse user_id from either JSON body, query string (?id=...), or $_POST
$data = json_decode(file_get_contents("php://input"), true);

$user_id = null;
if (!empty($data['user_id'])) {
    $user_id = (int)$data['user_id'];
} elseif (!empty($_GET['id'])) {
    $user_id = (int)$_GET['id'];
} elseif (!empty($_GET['user_id'])) {
    $user_id = (int)$_GET['user_id'];
} elseif (!empty($_POST['user_id'])) {
    $user_id = (int)$_POST['user_id'];
}

if (!$user_id) {
    http_response_code(400);
    echo json_encode([
        "status" => "error",
        "message" => "Missing required parameter: 'user_id' or query '?id=' is required to delete a user."
    ]);
    exit();
}

try {
    // 1. Check if the user exists before deleting
    $check_query = "SELECT user_id, full_name, email FROM users WHERE user_id = :user_id LIMIT 1";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);
    $check_stmt->execute();

    if ($check_stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            "status" => "error",
            "message" => "User with ID {$user_id} does not exist."
        ]);
        exit();
    }

    $user = $check_stmt->fetch();

    // 2. Perform the DELETE query
    $delete_query = "DELETE FROM users WHERE user_id = :user_id";
    $delete_stmt = $db->prepare($delete_query);
    $delete_stmt->bindParam(":user_id", $user_id, PDO::PARAM_INT);

    if ($delete_stmt->execute()) {
        http_response_code(200);
        echo json_encode([
            "status" => "success",
            "message" => "User deleted successfully.",
            "deleted_user" => [
                "user_id"   => $user['user_id'],
                "full_name" => $user['full_name'],
                "email"     => $user['email']
            ]
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Failed to delete user."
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
