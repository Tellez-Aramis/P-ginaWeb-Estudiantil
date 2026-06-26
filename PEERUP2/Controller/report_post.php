<?php
require_once '../Model/conexion.php';

$data = json_decode(file_get_contents('php://input'), true);

// Crear tabla de reportes si no existe
$conn->exec("CREATE TABLE IF NOT EXISTS reportes (
    id_report INT AUTO_INCREMENT PRIMARY KEY,
    id_post INT,
    id_us INT,
    motivo TEXT,
    fecha_reporte DATETIME,
    FOREIGN KEY (id_post) REFERENCES publicaciones(id_post),
    FOREIGN KEY (id_us) REFERENCES usuarios(id_us)
)");

$sql = "INSERT INTO reportes (id_post, id_us, motivo, fecha_reporte) VALUES (:id_post, :id_us, :motivo, NOW())";
$stmt = $conn->prepare($sql);
$result = $stmt->execute([
    ':id_post' => $data['post_id'],
    ':id_us' => $data['user_id'],
    ':motivo' => $data['motivo']
]);

echo json_encode(['success' => $result]);
?>