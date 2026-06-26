<?php
session_start();
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

$post_id = $data['post_id'] ?? 0;
$action = $data['action'] ?? '';
$motivo = $data['motivo'] ?? null;

if (!$post_id || !$action) {
    echo json_encode(['success' => false, 'error' => 'Datos incompletos']);
    exit;
}

try {
    $conn->beginTransaction();
    
    // Obtener el id_moderador real desde la sesión o desde la tabla moderadores
    // Por ahora, usar un valor fijo que existe en tu tabla moderadores (id_moderador = 101)
    $id_moderador = 101; // Este valor debe corresponder a un registro en tabla moderadores
    
    if ($action === 'aprobar') {
        $sql = "UPDATE publicaciones SET estatus = 'Aprobado', id_moderador_revisor = :moderador_id, fecha_revision = NOW() WHERE id_post = :post_id";
        $stmt = $conn->prepare($sql);
        $stmt->execute([':moderador_id' => $id_moderador, ':post_id' => $post_id]);
        
    } else if ($action === 'rechazar') {
        $sql = "UPDATE publicaciones SET estatus = 'Rechazado', id_moderador_revisor = :moderador_id, fecha_revision = NOW(), motivo_rechazo = :motivo WHERE id_post = :post_id";
        $stmt = $conn->prepare($sql);
        $stmt->execute([':moderador_id' => $id_moderador, ':motivo' => $motivo, ':post_id' => $post_id]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Acción no válida']);
        exit;
    }
    
    $conn->commit();
    echo json_encode(['success' => true]);
    
} catch (PDOException $e) {
    $conn->rollBack();
    echo json_encode(['success' => false, 'error' => 'Error en base de datos: ' . $e->getMessage()]);
}
?>