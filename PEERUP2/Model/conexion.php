<?php
$serverName = "sql305.infinityfree.com";
$database   = "if0_42193562_peerup";
$username   = "if0_42193562";
$password   = "Mariobross10";

try {
    $conn = new PDO(
        "mysql:host=$serverName;dbname=$database;charset=utf8",
        $username,
        $password
    );
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

} catch (PDOException $e) {
    echo "Error de conexión: " . $e->getMessage();
}
?>