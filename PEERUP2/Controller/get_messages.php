<?php
require_once '../Model/conexion.php';

$user_id = $_GET['user_id'] ?? 0;
$other_user_id = $_GET['other_user_id'] ?? 0;

$sql = "SELECT * FROM mensajes 
        WHERE (sender_id = :user_id AND receiver_id = :other_id) 
            OR (sender_id = :other_id AND receiver_id = :user_id)
        ORDER BY fecha_envio ASC";

$stmt = $conn->prepare($sql);
$stmt->execute([':user_id' => $user_id, ':other_id' => $other_user_id]);
$messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'messages' => $messages]);
?>