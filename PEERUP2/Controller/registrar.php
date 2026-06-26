<?php
require '../Model/conexion.php';

// Nota: En conexion.php la variable se llama $conn, no $conexion
global $conn;

// Recoger y limpiar datos del formulario
$nombre   = trim($_POST['nombre'] ?? '');
$correo   = trim($_POST['correo'] ?? '');
$password = trim($_POST['password'] ?? '');
$telefono = trim($_POST['telefono'] ?? '');
$rol      = trim($_POST['rol'] ?? 'Estudiante');
$id_c     = trim($_POST['id_c'] ?? '');

// Validar campos obligatorios
if (empty($nombre) || empty($correo) || empty($password) || empty($id_c)) {
    die("Error: todos los campos obligatorios deben estar llenos.");
}

try {
    // Hash de la contraseña con bcrypt
    $password_hash = password_hash($password, PASSWORD_BCRYPT);
    
    // Verificar que el correo no esté ya registrado
    $check_sql = "SELECT id_us FROM usuarios WHERE correo = :correo";
    $check_stmt = $conn->prepare($check_sql);
    $check_stmt->execute([':correo' => $correo]);
    
    if ($check_stmt->rowCount() > 0) {
        die("Error: ya existe una cuenta con ese correo. <a href='login.html'>Inicia sesión</a>");
    }
    
    // Obtener el siguiente ID disponible
    $max_id_sql = "SELECT MAX(id_us) AS max_id FROM usuarios";
    $max_id_stmt = $conn->query($max_id_sql);
    $max_id_result = $max_id_stmt->fetch(PDO::FETCH_ASSOC);
    $id_us = ($max_id_result['max_id'] ?? 0) + 1;
    
    // Insertar nuevo usuario
    $sql = "INSERT INTO usuarios (id_us, nombre, correo, password, telefono, rol, id_c)
            VALUES (:id_us, :nombre, :correo, :password, :telefono, :rol, :id_c)";
    
    $stmt = $conn->prepare($sql);
    $stmt->execute([
        ':id_us' => $id_us,
        ':nombre' => $nombre,
        ':correo' => $correo,
        ':password' => $password_hash,
        ':telefono' => $telefono,
        ':rol' => $rol,
        ':id_c' => $id_c
    ]);
    
    header("Location: ../View/bienvenido.php?tipo=estudiante&nombre=" . urlencode($nombre));
    exit();
    
} catch (PDOException $e) {
    die("Error al registrar: " . $e->getMessage());
}
?>