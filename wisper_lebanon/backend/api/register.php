<?php
session_start();
require_once __DIR__ . '/../db.php';

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['full_name'], $data['email'], $data['phone'], $data['password'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

$full_name = trim($data['full_name']);
$email = trim($data['email']);
$phone = trim($data['phone']);
$password = password_hash($data['password'], PASSWORD_DEFAULT);

$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(['error' => 'Email already exists']);
    exit;
}

$stmt = $pdo->prepare("INSERT INTO users (full_name, email, phone, password) VALUES (?, ?, ?, ?)");
$stmt->execute([$full_name, $email, $phone, $password]);

$_SESSION['user_id'] = $pdo->lastInsertId();
$_SESSION['user_name'] = $full_name;

echo json_encode(['success' => true, 'user' => ['id' => $_SESSION['user_id'], 'name' => $full_name]]);