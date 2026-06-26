<?php
require_once '../Model/conexion.php';

try {
    $total_usuarios = $conn->query("SELECT COUNT(*) FROM usuarios")->fetchColumn();
    $pendientes = $conn->query("SELECT COUNT(*) FROM publicaciones WHERE estatus = 'Pendiente'")->fetchColumn();
    $aprobadas = $conn->query("SELECT COUNT(*) FROM publicaciones WHERE estatus = 'Aprobado'")->fetchColumn();
    $rechazadas = $conn->query("SELECT COUNT(*) FROM publicaciones WHERE estatus = 'Rechazado'")->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'total_usuarios' => $total_usuarios,
        'pendientes' => $pendientes,
        'aprobadas' => $aprobadas,
        'rechazadas' => $rechazadas
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>