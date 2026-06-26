<?php
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

$sql = "UPDATE mensajes SET leido = 1 
        WHERE receiver_id = :user_id AND sender_id = :other_user_id AND leido = 0";

$stmt = $conn->prepare($sql);
$stmt->execute([
    ':user_id' => $data['user_id'],
    ':other_user_id' => $data['other_user_id']
]);

echo json_encode(['success' => true]);
?>