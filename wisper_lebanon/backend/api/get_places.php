<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../db.php';

try {
    $stmt = $pdo->query("SELECT id, name, region, description, area_size, cost, phone, image FROM tourist_places");
    $places = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($places, JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not fetch places']);
}