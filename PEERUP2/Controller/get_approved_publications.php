<?php
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);
$page = $data['page'] ?? 1;
$limit = 10;
$offset = ($page - 1) * $limit;

$sql = "SELECT p.*, u.nombre as autor 
        FROM publicaciones p 
        JOIN usuarios u ON p.id_us = u.id_us 
        WHERE p.estatus = 'Aprobado'";
$params = [];

if (!empty($data['materia'])) {
    $sql .= " AND p.materia LIKE :materia";
    $params[':materia'] = '%' . $data['materia'] . '%';
}
if (!empty($data['maestro'])) {
    $sql .= " AND p.maestro LIKE :maestro";
    $params[':maestro'] = '%' . $data['maestro'] . '%';
}
if (!empty($data['tipo'])) {
    $sql .= " AND p.tipo_material LIKE :tipo";
    $params[':tipo'] = '%' . $data['tipo'] . '%';
}

$sql .= " ORDER BY p.fecha_creacion DESC LIMIT $limit OFFSET $offset";
$stmt = $conn->prepare($sql);
$stmt->execute($params);
$posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

$upload_dir = dirname(__DIR__) . '/uploads/';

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