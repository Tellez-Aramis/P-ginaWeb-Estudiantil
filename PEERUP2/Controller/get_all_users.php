<?php
require_once '../Model/conexion.php';

$sql = "SELECT 
                u.id_us, 
                u.nombre, 
                u.correo, 
                u.telefono, 
                COALESCE(c.nom_carrera, 'Sin carrera') as carrera,
                (SELECT COUNT(*) FROM publicaciones WHERE id_us = u.id_us) as total_publicaciones,
                (SELECT COUNT(*) FROM publicaciones WHERE id_us = u.id_us AND estatus = 'Aprobado') as aprobadas,
                (SELECT COUNT(*) FROM publicaciones WHERE id_us = u.id_us AND estatus = 'Rechazado') as rechazadas
        FROM usuarios u
        LEFT JOIN carrera c ON u.id_c = c.id_c
        ORDER BY u.id_us";

$stmt = $conn->query($sql);
$users = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'users' => $users]);
?>