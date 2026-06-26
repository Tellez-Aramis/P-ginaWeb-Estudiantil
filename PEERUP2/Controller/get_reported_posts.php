<?php
require_once '../Model/conexion.php';

// Verificar si la tabla reportes existe, si no, crear temporalmente
try {
    $sql = "SELECT p.id_post, p.titulo, p.contenido, p.fecha_creacion, u.nombre as autor,
            (SELECT COUNT(*) FROM reportes r WHERE r.id_post = p.id_post) as veces_reportado
            FROM publicaciones p
            JOIN usuarios u ON p.id_us = u.id_us
            WHERE EXISTS (SELECT 1 FROM reportes r WHERE r.id_post = p.id_post)
            ORDER BY veces_reportado DESC";
    
    $stmt = $conn->query($sql);
    $reports = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Si no hay tabla reportes o está vacía
    if (empty($reports)) {
        $reports = [];
    }
    
} catch (PDOException $e) {
    // La tabla podría no existir
    $reports = [];
}

echo json_encode(['success' => true, 'reports' => $reports]);
?>