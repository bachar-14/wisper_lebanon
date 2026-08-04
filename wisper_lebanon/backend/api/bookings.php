<?php
session_start();
require_once __DIR__ . '/../db.php';

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'You must be logged in']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data || !isset($data['trip_id'], $data['full_name'], $data['phone'], $data['number_of_people'], $data['pickup_location'], $data['payment_method'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing booking data']);
    exit;
}

$pdo->beginTransaction();

try {
    $stmt = $pdo->prepare("INSERT INTO bookings (user_id, trip_id, full_name, phone, emergency_phone, number_of_people, pickup_location, booking_date) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())");
    $stmt->execute([
        $_SESSION['user_id'],
        $data['trip_id'],
        $data['full_name'],
        $data['phone'],
        $data['emergency_phone'] ?? null,
        $data['number_of_people'],
        $data['pickup_location']
    ]);
    $booking_id = $pdo->lastInsertId();

    $stmt = $pdo->prepare("INSERT INTO payments (booking_id, payment_method, payment_status) VALUES (?, ?, 'completed')");
    $stmt->execute([$booking_id, $data['payment_method']]);

    $pdo->commit();
    echo json_encode(['success' => true, 'booking_id' => $booking_id]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(['error' => 'Booking failed']);
}