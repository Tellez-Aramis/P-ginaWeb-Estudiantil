<?php
session_start();
require_once '../Model/conexion.php';

$correo       = trim($_POST['correo'] ?? '');
$password     = trim($_POST['password'] ?? '');
$tipo_usuario = trim($_POST['tipo_usuario'] ?? 'estudiante');

if (empty($correo) || empty($password)) {
    die("Error: correo y contraseña son obligatorios.");
}

try {
    // Buscar usuario por correo
    $sql = "SELECT id_us, nombre, password, rol FROM usuarios WHERE correo = :correo";
    $stmt = $conn->prepare($sql);
    $stmt->execute([':correo' => $correo]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    // Verificar que existe
    if (!$user) {
        die("Error: correo no registrado. <a href='../View/login.html'>Intentar de nuevo</a>");
    }
    
    // Verificar contraseña
    if (!password_verify($password, $user['password'])) {
        die("Error: contraseña incorrecta. <a href='../View/login.html'>Intentar de nuevo</a>");
    }
    
    $id_us  = $user['id_us'];
    $nombre = $user['nombre'];
    
    // Guardar en sesión
    $_SESSION['user_id'] = $id_us;
    $_SESSION['user_nombre'] = $nombre;
    $_SESSION['user_rol'] = $user['rol'];
    
    // Si el usuario seleccionó moderador, verificar que realmente sea moderador
    if ($tipo_usuario === 'moderador') {
        $mod_sql = "SELECT id_moderador FROM moderadores WHERE id_us = :id_us";
        $mod_stmt = $conn->prepare($mod_sql);
        $mod_stmt->execute([':id_us' => $id_us]);
        
        if ($mod_stmt->rowCount() === 0) {
            die("Error: esta cuenta no tiene permisos de moderador. <a href='../View/login.html'>Intentar de nuevo</a>");
        }
        
        header("Location: ../View/moderador_dashboard.php?tipo=moderador&nombre=" . urlencode($nombre));
        exit();
    }
    
header("Location: ../View/bienvenido.php?tipo=estudiante&nombre=" . urlencode($nombre));
exit();
    
} catch (PDOException $e) {
    die("Error en la base de datos: " . $e->getMessage());
}
?>