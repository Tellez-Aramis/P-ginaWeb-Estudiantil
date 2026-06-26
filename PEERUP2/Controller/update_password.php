<?php
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

// Verificar contraseña actual
$sql = "SELECT password FROM usuarios WHERE id_us = :user_id";
$stmt = $conn->prepare($sql);
$stmt->execute([':user_id' => $data['user_id']]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!password_verify($data['current_password'], $user['password'])) {
    echo json_encode(['success' => false, 'error' => 'Contraseña actual incorrecta']);
    exit;
}

$new_hash = password_hash($data['new_password'], PASSWORD_BCRYPT);
$sql = "UPDATE usuarios SET password = :password WHERE id_us = :user_id";
$stmt = $conn->prepare($sql);
$result = $stmt->execute([
    ':password' => $new_hash,
    ':user_id' => $data['user_id']
]);

echo json_encode(['success' => $result]);
?>