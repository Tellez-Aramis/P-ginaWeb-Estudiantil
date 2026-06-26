<?php
require_once '../Model/conexion.php';

$search = $_GET['q'] ?? '';
$exclude = $_GET['exclude'] ?? 0;

$sql = "SELECT u.id_us, u.nombre, u.correo, c.nom_carrera as carrera 
        FROM usuarios u
        LEFT JOIN carrera c ON u.id_c = c.id_c
        WHERE u.nombre LIKE :search AND u.id_us != :exclude
        LIMIT 10";

$stmt = $conn->prepare($sql);
$stmt->execute([':search' => '%' . $search . '%', ':exclude' => $exclude]);
$users = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'users' => $users]);
?>