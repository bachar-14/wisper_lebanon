<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../db.php';

try {
    $stmt = $pdo->query("
        SELECT 
            r.rating,
            r.comment,
            r.created_at,
            u.full_name AS user_name,
            t.title AS trip_title
        FROM reviews r
        JOIN users u ON r.user_id = u.id
        JOIN trips t ON r.trip_id = t.id
        ORDER BY r.created_at DESC
        LIMIT 10
    ");
    $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($reviews, JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch reviews']);
}