<?php
require_once '../Model/conexion.php';

$id_post = $_GET['id'] ?? 0;

if (!$id_post) {
    die("No se especificó el archivo");
}

$sql = "SELECT archivo, nombre_original FROM publicaciones WHERE id_post = :id_post";
$stmt = $conn->prepare($sql);
$stmt->execute([':id_post' => $id_post]);
$post = $stmt->fetch(PDO::FETCH_ASSOC);

if ($post && $post['archivo']) {
    // La ruta está guardada como 'uploads/nombre_archivo'
    $ruta_completa = dirname(__DIR__) . '/' . $post['archivo'];
    
    if (file_exists($ruta_completa)) {
        $nombre_descarga = $post['nombre_original'] ?? basename($post['archivo']);
        
        header('Content-Type: application/octet-stream');
        header('Content-Disposition: attachment; filename="' . $nombre_descarga . '"');
        header('Content-Length: ' . filesize($ruta_completa));
        header('Cache-Control: no-cache');
        
        readfile($ruta_completa);
        exit;
    } else {
        die("Archivo no encontrado en: " . $ruta_completa);
    }
}

die("No hay archivo asociado a esta publicación");
?>