<?php
session_start();
require_once __DIR__ . '/../db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['email'], $data['password'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Email and password required']);
    exit;
}

$stmt = $pdo->prepare("SELECT id, full_name, password FROM users WHERE email = ?");
$stmt->execute([trim($data['email'])]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($data['password'], $user['password'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Invalid email or password']);
    exit;
}

$_SESSION['user_id'] = $user['id'];
$_SESSION['user_name'] = $user['full_name'];

echo json_encode(['success' => true, 'user' => ['id' => $user['id'], 'name' => $user['full_name']]]);