<?php
session_start();
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);
$page = $data['page'] ?? 1;
$limit = 10;
$offset = ($page - 1) * $limit;

$sql = "SELECT p.*, u.nombre as autor 
        FROM publicaciones p 
        JOIN usuarios u ON p.id_us = u.id_us 
        WHERE p.estatus = 'Pendiente'";
$params = [];

if (!empty($data['materia'])) {
    $sql .= " AND p.materia LIKE :materia";
    $params[':materia'] = '%' . $data['materia'] . '%';
}
if (!empty($data['autor'])) {
    $sql .= " AND u.nombre LIKE :autor";
    $params[':autor'] = '%' . $data['autor'] . '%';
}

$sql .= " ORDER BY p.fecha_creacion DESC LIMIT $limit OFFSET $offset";
$stmt = $conn->prepare($sql);
$stmt->execute($params);
$posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($posts as &$post) {
    if ($post['archivo']) {
        $ruta_completa = dirname(__DIR__) . '/' . $post['archivo'];
        if (file_exists($ruta_completa)) {
            $post['tiene_archivo'] = true;
            $post['nombre_archivo'] = $post['nombre_original'] ?? basename($post['archivo']);
        } else {
            $post['tiene_archivo'] = false;
            $post['archivo'] = null;
        }
    } else {
        $post['tiene_archivo'] = false;
    }
}

echo json_encode(['success' => true, 'posts' => $posts]);
?>