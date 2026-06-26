<?php
session_start();
require_once '../Model/conexion.php';

// Para depuración
error_log("=== CREATE POST DEBUG ===");
error_log("POST data: " . print_r($_POST, true));
error_log("FILES data: " . print_r($_FILES, true));

// Obtener ID de usuario
$id_us = $_SESSION['user_id'] ?? $_POST['user_id'] ?? 2;

$titulo = $_POST['titulo'] ?? '';
$contenido = $_POST['descripcion'] ?? '';
$materia = $_POST['materia'] ?? '';
$maestro = $_POST['maestro'] ?? '';
$plan_estudio = $_POST['plan_estudio'] ?? '';
$tipo_material = $_POST['tipo_material'] ?? '';

// Validar
if (empty($titulo) || empty($contenido) || empty($materia) || empty($tipo_material)) {
    echo json_encode(['success' => false, 'error' => 'Faltan campos obligatorios']);
    exit;
}

// Directorio de uploads
$upload_dir = dirname(__DIR__) . '/uploads/';
if (!file_exists($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

$archivo_path = null;
$nombre_original = null;

if (isset($_FILES['archivo']) && $_FILES['archivo']['error'] === UPLOAD_ERR_OK) {
    $file = $_FILES['archivo'];
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $nombre_original = $file['name'];
    $nombre_unico = time() . '_' . uniqid() . '.' . $extension;
    $archivo_path = 'uploads/' . $nombre_unico;
    $ruta_completa = dirname(__DIR__) . '/' . $archivo_path;
    
    if (move_uploaded_file($file['tmp_name'], $ruta_completa)) {
        error_log("Archivo guardado en: " . $ruta_completa);
    } else {
        error_log("Error al mover el archivo");
        $archivo_path = null;
    }
}

try {
    $sql = "INSERT INTO publicaciones (id_us, titulo, contenido, materia, maestro, plan_estudio, tipo_material, archivo, nombre_original, fecha_creacion, estatus) 
            VALUES (:id_us, :titulo, :contenido, :materia, :maestro, :plan_estudio, :tipo_material, :archivo, :nombre_original, NOW(), 'Pendiente')";
    
    $stmt = $conn->prepare($sql);
    $result = $stmt->execute([
        ':id_us' => $id_us,
        ':titulo' => $titulo,
        ':contenido' => $contenido,
        ':materia' => $materia,
        ':maestro' => $maestro,
        ':plan_estudio' => $plan_estudio,
        ':tipo_material' => $tipo_material,
        ':archivo' => $archivo_path,
        ':nombre_original' => $nombre_original
    ]);
    
    if ($result) {
        echo json_encode(['success' => true, 'message' => 'Publicación enviada a revisión']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Error en la inserción']);
    }
} catch (PDOException $e) {
    error_log("DB Error: " . $e->getMessage());
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
?>