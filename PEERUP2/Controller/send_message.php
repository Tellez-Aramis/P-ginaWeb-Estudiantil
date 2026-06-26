<?php
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

$sql = "INSERT INTO mensajes (sender_id, receiver_id, mensaje, fecha_envio, leido) 
        VALUES (:sender_id, :receiver_id, :mensaje, NOW(), 0)";

$stmt = $conn->prepare($sql);
$result = $stmt->execute([
    ':sender_id' => $data['sender_id'],
    ':receiver_id' => $data['receiver_id'],
    ':mensaje' => $data['mensaje']
]);

echo json_encode(['success' => $result]);
?>