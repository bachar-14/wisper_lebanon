<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../db.php';

$baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http") . "://$_SERVER[HTTP_HOST]/wisper_lebanon2/";

try {
    $stmt = $pdo->query("SELECT id, title, destinations, trip_date, departure_time, return_time, contact_phone, price, COALESCE(image, 'images/default.jpg') as image, description FROM trips ORDER BY trip_date ASC");
    $trips = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($trips as &$trip) {
        $trip['image_url'] = $baseUrl . $trip['image'];
    }
    unset($trip);

    echo json_encode($trips, JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}