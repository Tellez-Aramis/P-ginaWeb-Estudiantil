<?php
require_once '../Model/conexion.php';

$user_id = $_GET['user_id'] ?? $_POST['user_id'] ?? 0;

if (!$user_id) {
    echo json_encode(['success' => false, 'error' => 'Usuario no especificado', 'posts' => []]);
    exit;
}

$sql = "SELECT * FROM publicaciones WHERE id_us = :user_id ORDER BY fecha_creacion DESC";
$stmt = $conn->prepare($sql);
$stmt->execute([':user_id' => $user_id]);
$posts = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($posts as &$post) {
    // Verificar archivo
    if ($post['archivo'] && file_exists(dirname(__DIR__) . '/' . $post['archivo'])) {
        $post['tiene_archivo'] = true;
        $post['nombre_archivo'] = $post['nombre_original'] ?? basename($post['archivo']);
    } else {
        $post['tiene_archivo'] = false;
        $post['archivo'] = null;
    }
}

echo json_encode(['success' => true, 'posts' => $posts]);
?>