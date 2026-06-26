<?php
require_once '../Model/conexion.php';

$user_id = $_GET['user_id'] ?? 0;

$sql = "SELECT COUNT(*) as total FROM mensajes WHERE receiver_id = :user_id AND leido = 0";
$stmt = $conn->prepare($sql);
$stmt->execute([':user_id' => $user_id]);
$result = $stmt->fetch(PDO::FETCH_ASSOC);

echo json_encode(['unread_count' => $result['total']]);
?>