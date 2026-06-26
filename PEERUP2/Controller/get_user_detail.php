<?php
require_once '../Model/conexion.php';

$user_id = $_GET['user_id'] ?? 0;

$sql = "SELECT 
            u.*, 
            c.nom_carrera as carrera,
            (SELECT COUNT(*) FROM publicaciones WHERE id_us = u.id_us) as total_publicaciones,
            (SELECT COUNT(*) FROM publicaciones WHERE id_us = u.id_us AND estatus = 'Aprobado') as aprobadas,
            (SELECT COUNT(*) FROM publicaciones WHERE id_us = u.id_us AND estatus = 'Rechazado') as rechazadas,
            (SELECT COUNT(*) FROM publicaciones WHERE id_us = u.id_us AND estatus = 'Pendiente') as pendientes
        FROM usuarios u
        LEFT JOIN carrera c ON u.id_c = c.id_c
        WHERE u.id_us = :user_id";

$stmt = $conn->prepare($sql);
$stmt->execute([':user_id' => $user_id]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'user' => $user]);
?>