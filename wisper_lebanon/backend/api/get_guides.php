<?php
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../db.php';

try {
    $stmt = $pdo->query("SELECT id, full_name, image, bio, experience_years, rating, languages, specialization FROM guides ORDER BY created_at ASC");
    $guides = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Format rating as float
    foreach ($guides as &$g) {
        $g['rating'] = (float) $g['rating'];
        // If image is a relative path, prepend base URL if needed – here we keep relative.
    }
    echo json_encode($guides, JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Could not fetch guides']);
}