<?php
require_once '../Model/conexion.php';

$user_id = $_GET['user_id'] ?? 0;

if (!$user_id) {
    echo json_encode(['success' => false, 'conversations' => [], 'total_unread' => 0]);
    exit;
}

$sql = "SELECT DISTINCT 
            CASE 
                WHEN m.sender_id = :user_id THEN m.receiver_id 
                ELSE m.sender_id 
            END as other_user_id,
            u.nombre,
            (SELECT mensaje FROM mensajes 
             WHERE (sender_id = :user_id AND receiver_id = other_user_id) 
                OR (sender_id = other_user_id AND receiver_id = :user_id) 
             ORDER BY fecha_envio DESC LIMIT 1) as last_message,
            (SELECT fecha_envio FROM mensajes 
             WHERE (sender_id = :user_id AND receiver_id = other_user_id) 
                OR (sender_id = other_user_id AND receiver_id = :user_id) 
             ORDER BY fecha_envio DESC LIMIT 1) as last_date,
            (SELECT COUNT(*) FROM mensajes 
             WHERE receiver_id = :user_id AND sender_id = other_user_id AND leido = 0) as unread_count
        FROM mensajes m
        JOIN usuarios u ON u.id_us = CASE 
            WHEN m.sender_id = :user_id THEN m.receiver_id 
            ELSE m.sender_id 
        END
        WHERE m.sender_id = :user_id OR m.receiver_id = :user_id
        ORDER BY last_date DESC";

$stmt = $conn->prepare($sql);
$stmt->execute([':user_id' => $user_id]);
$conversations = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Limpiar resultados
foreach ($conversations as &$conv) {
    $conv['user_id'] = $conv['other_user_id'];
    unset($conv['other_user_id']);
}

$total_unread = array_sum(array_column($conversations, 'unread_count'));

echo json_encode(['success' => true, 'conversations' => $conversations, 'total_unread' => $total_unread]);
?>