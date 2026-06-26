<?php
require_once '../Model/conexion.php';

$user_id = $_POST['user_id'];
$nombre = $_POST['nombre'];
$correo = $_POST['correo'];
$telefono = $_POST['telefono'];

$sql = "UPDATE usuarios SET nombre = :nombre, correo = :correo, telefono = :telefono WHERE id_us = :user_id";
$stmt = $conn->prepare($sql);
$result = $stmt->execute([
    ':nombre' => $nombre,
    ':correo' => $correo,
    ':telefono' => $telefono,
    ':user_id' => $user_id
]);

echo json_encode(['success' => $result]);
?>