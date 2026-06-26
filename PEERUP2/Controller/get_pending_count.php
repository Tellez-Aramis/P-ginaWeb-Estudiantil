<?php
require_once '../Model/conexion.php';

$count = $conn->query("SELECT COUNT(*) FROM publicaciones WHERE estatus = 'Pendiente'")->fetchColumn();

echo json_encode(['count' => (int)$count]);
?>