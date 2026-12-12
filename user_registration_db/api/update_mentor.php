<?php
// api/update_mentor.php
// Saves the student's chosen Cartoon Mentor, Spark Gems, Stage Progress, and Strong/Weak topics in user_registration table
// Also supports GET to list all rows in user_registration table!

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/config/db.php';

$database = new Database();
$db = $database->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->query("SELECT id, name, user_id, mentor, current_era, current_stage, spark_gems, battery_streak, strong_topics, weak_topics, registration_date FROM user_registration ORDER BY id DESC");
    $rows = $stmt->fetchAll();
    echo json_encode([
        "status" => "success",
        "table"  => "user_registration",
        "driver" => $database->driver,
        "count"  => count($rows),
        "rows"   => $rows
    ]);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);
if (empty($data)) {
    $data = $_POST;
}

$user_id       = trim($data['user_id'] ?? '');
$mentor        = trim($data['mentor'] ?? '');
$current_stage = trim($data['current_stage'] ?? '');
$spark_gems    = isset($data['spark_gems']) ? (int)$data['spark_gems'] : null;
$strong_topics = isset($data['strong_topics']) ? trim($data['strong_topics']) : null;
$weak_topics   = isset($data['weak_topics']) ? trim($data['weak_topics']) : null;

if (empty($user_id)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "user_id is required to update user_registration."]);
    exit();
}

try {
    $fields = [];
    $params = [":user_id" => $user_id];

    if (!empty($mentor)) {
        $fields[] = "mentor = :mentor";
        $params[":mentor"] = $mentor;
    }
    if (!empty($current_stage)) {
        $fields[] = "current_stage = :stage";
        $params[":stage"] = $current_stage;
    }
    if ($spark_gems !== null) {
        $fields[] = "spark_gems = :gems";
        $params[":gems"] = $spark_gems;
    }
    if ($strong_topics !== null) {
        $fields[] = "strong_topics = :strong";
        $params[":strong"] = $strong_topics;
    }
    if ($weak_topics !== null) {
        $fields[] = "weak_topics = :weak";
        $params[":weak"] = $weak_topics;
    }

    if (!empty($fields)) {
        $sql = "UPDATE user_registration SET " . implode(", ", $fields) . " WHERE user_id = :user_id";
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
    }

    echo json_encode([
        "status"  => "success",
        "message" => "Updated user_registration record for '$user_id'!"
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>