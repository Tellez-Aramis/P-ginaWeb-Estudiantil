<?php
session_start();
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);
$filters = $data ?? [];

$page = $filters['page'] ?? 1;
$limit = 10;
$offset = ($page - 1) * $limit;

$sql = "SELECT p.*, u.nombre as autor 
        FROM publicaciones p 
        JOIN usuarios u ON p.id_us = u.id_us 
        WHERE p.estatus = 'Aprobado'";

$params = [];

if (!empty($filters['materia'])) {
    $sql .= " AND p.materia = :materia";
    $params[':materia'] = $filters['materia'];
}
if (!empty($filters['maestro'])) {
    $sql .= " AND p.maestro = :maestro";
    $params[':maestro'] = $filters['maestro'];
}
if (!empty($filters['plan'])) {
    $sql .= " AND p.plan_estudio = :plan";
    $params[':plan'] = $filters['plan'];
}
if (!empty($filters['tipo'])) {
    $sql .= " AND p.tipo_material = :tipo";
    $params[':tipo'] = $filters['tipo'];
}

$sql .= " ORDER BY p.fecha_creacion DESC LIMIT $limit OFFSET $offset";

$stmt = $conn->prepare($sql);
$stmt->execute($params);
$posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'posts' => $posts]);
?>