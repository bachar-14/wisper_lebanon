<?php
require_once __DIR__ . '/../db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['full_name'], $data['subject'], $data['message'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing fields']);
    exit;
}

$stmt = $pdo->prepare("INSERT INTO messages (name, subject, message) VALUES (?, ?, ?)");
$stmt->execute([
    trim($data['full_name']),
    trim($data['subject']),
    trim($data['message'])
]);

echo json_encode(['success' => true]);