<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
// Story data endpoint
if (isset($_GET['fetch']) && $_GET['fetch'] === 'story') {
    header('Content-Type: application/json; charset=utf-8');
    require_once __DIR__ . '/backend/db.php';

    try {
        $stmt = $pdo->query("
            SELECT 
                CASE 
                    WHEN LOWER(location) LIKE '%north%' OR LOWER(location) LIKE '%cedar%' OR LOWER(location) LIKE '%qadisha%' THEN 'nature'
                    WHEN LOWER(location) LIKE '%bekaa%' OR LOWER(location) LIKE '%baalbek%' OR LOWER(location) LIKE '%byblos%' OR LOWER(location) LIKE '%history%' THEN 'history'
                    WHEN LOWER(location) LIKE '%beirut%' OR LOWER(location) LIKE '%tyre%' OR LOWER(location) LIKE '%coast%' OR LOWER(location) LIKE '%night%' THEN 'experience'
                    ELSE 'experience'
                END AS category,
                description
            FROM videos
            WHERE description IS NOT NULL AND description <> ''
            ORDER BY created_at DESC
        ");

        $data = ['nature' => [], 'history' => [], 'experience' => []];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $cat = $row['category'];
            if (isset($data[$cat])) {
                $data[$cat][] = $row['description'];
            }
        }

        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Could not fetch stories: ' . $e->getMessage()]);
    }
    exit;
}
// ── MAP PLACES endpoint ─────────────────────────────────────────
// Usage: places.php?fetch=map_places
// Returns JSON array of places with lat/lng/image for map markers
if (isset($_GET['fetch']) && $_GET['fetch'] === 'map_places') {
    header('Content-Type: application/json; charset=utf-8');

    // ← أضف هاتين السطرين — يمنعان أي HTML error من يكسر الـ JSON
    ini_set('display_errors', 0);
    error_reporting(0);

    require_once __DIR__ . '/backend/db.php';

    try {
        $stmt = $pdo->query("
            SELECT
                title,
                description,
                image,
                lat,
                lng
            FROM places
            WHERE lat IS NOT NULL
              AND lng IS NOT NULL
              AND title IS NOT NULL
            ORDER BY created_at DESC
            LIMIT 50
        ");

        $places = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($places as &$p) {
            $p['lat'] = (float) $p['lat'];
            $p['lng'] = (float) $p['lng'];
        }
        unset($p);

        echo json_encode($places, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
    exit;
}
// ── END MAP PLACES endpoint ────────────────────────────────────
?>