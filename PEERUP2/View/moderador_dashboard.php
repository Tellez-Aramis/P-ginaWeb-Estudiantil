<?php
session_start();
require_once '../Model/conexion.php';

// Verificar que sea moderador
$tipo = $_GET['tipo'] ?? '';
$nombre = $_GET['nombre'] ?? 'Moderador';
if ($tipo !== 'moderador') {
    header("Location: ../index.html");
    exit();
    
}

// Obtener estadísticas
try {
    // Total de usuarios
    $stmt = $conn->query("SELECT COUNT(*) as total FROM usuarios");
    $totalUsuarios = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Publicaciones pendientes
    $stmt = $conn->query("SELECT COUNT(*) as total FROM publicaciones WHERE estatus = 'Pendiente'");
    $pendientes = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Publicaciones aprobadas
    $stmt = $conn->query("SELECT COUNT(*) as total FROM publicaciones WHERE estatus = 'Aprobado'");
    $aprobadas = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Publicaciones rechazadas
    $stmt = $conn->query("SELECT COUNT(*) as total FROM publicaciones WHERE estatus = 'Rechazado'");
    $rechazadas = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Usuarios con más publicaciones rechazadas
    $stmt = $conn->query("
        SELECT u.nombre, COUNT(p.id_post) as rechazadas 
        FROM usuarios u 
        JOIN publicaciones p ON u.id_us = p.id_us 
        WHERE p.estatus = 'Rechazado' 
        GROUP BY u.id_us 
        ORDER BY rechazadas DESC 
        LIMIT 5
    ");
    $topRechazados = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Obtener materias únicas para filtros
    $stmtMaterias = $conn->query("SELECT DISTINCT materia FROM publicaciones WHERE materia IS NOT NULL AND materia != '' ORDER BY materia");
    $materias = $stmtMaterias->fetchAll(PDO::FETCH_ASSOC);
    
} catch (PDOException $e) {
    $totalUsuarios = $pendientes = $aprobadas = $rechazadas = 0;
    $topRechazados = [];
    $materias = [];
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Panel Moderador - PEERUP</title>
    <link rel="icon" type="image/x-icon" href="../Images/PEERUPPNG_VERDE.ico"/>
    <link rel="stylesheet" href="../CSS/feed.css">
    <link rel="stylesheet" href="../CSS/moderador.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <div class="app-container">
        <!-- Sidebar izquierdo -->
        <aside class="sidebar">
            <div class="sidebar-header">
                <img src="../Images/PEERUPPNG_VERDE.ico" alt="PEERUP" class="logo-icon" style="height: 150px; width: auto; border-radius: 50%;">
            </div>
            
            <div class="user-welcome">
                <span class="user-icon">👨‍💻</span>
                <div>
                    <p class="welcome-text">Panel de Moderador</p>
                    <p class="user-name"><?= htmlspecialchars($nombre) ?></p>
                </div>
            </div>

            <nav class="sidebar-nav">
                <a href="#" class="nav-link active" data-section="revision">
                    <i class="fas fa-clipboard-list"></i> Revisar Publicaciones
                    <span class="badge" id="pendingBadge"><?= $pendientes ?></span>
                </a>
                <a href="#" class="nav-link" data-section="dashboard">
                    <i class="fas fa-chart-line"></i> Estadísticas
                </a>
                <a href="#" class="nav-link" data-section="usuarios">
                    <i class="fas fa-users"></i> Gestionar Usuarios
                </a>
                <a href="#" class="nav-link" data-section="reportes">
                    <i class="fas fa-flag"></i> Reportes
                </a>
            </nav>

            <div class="sidebar-footer">
                <a href="../index.html" class="logout-btn">
                    <i class="fas fa-sign-out-alt"></i> Cerrar Sesión
                </a>
            </div>
        </aside>

        <!-- Contenido principal -->
        <main class="main-content">
            <div class="content-header">
                <h1 id="section-title">Revisar Publicaciones</h1>
            </div>

            <!-- Filtros solo para la sección de revisión -->
            <div class="filters-section" id="filtersSection">
                <div class="filter-group">
                    <label>Materia</label>
                    <input type="text" id="filter-materia" placeholder="Buscar por materia...">
                </div>
                <div class="filter-group">
                    <label>Autor</label>
                    <input type="text" id="filter-autor" placeholder="Buscar por autor...">
                </div>
                <button class="btn-filter" id="btnFilter">
                    <i class="fas fa-search"></i> Filtrar
                </button>
                <button class="btn-clear-filter" id="btnClearFilter">
                    <i class="fas fa-times"></i> Limpiar
                </button>
            </div>

            <!-- Dashboard stats (visible solo en sección dashboard) -->
            <div id="dashboardContent" style="display: none;">
                <div class="stats-dashboard">
                    <div class="stat-card">
                        <i class="fas fa-users"></i>
                        <div class="stat-number"><?= $totalUsuarios ?></div>
                        <div class="stat-label">Total Usuarios</div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-clock"></i>
                        <div class="stat-number"><?= $pendientes ?></div>
                        <div class="stat-label">Pendientes de Revisar</div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-check-circle"></i>
                        <div class="stat-number"><?= $aprobadas ?></div>
                        <div class="stat-label">Publicaciones Aprobadas</div>
                    </div>
                    <div class="stat-card">
                        <i class="fas fa-times-circle"></i>
                        <div class="stat-number"><?= $rechazadas ?></div>
                        <div class="stat-label">Publicaciones Rechazadas</div>
                    </div>
                </div>
                
                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-exclamation-triangle"></i> Usuarios con más rechazos</h3>
                        <button class="btn-print" onclick="printTopRechazados()">
                            <i class="fas fa-print"></i> Imprimir
                        </button>
                    </div>
                    <div class="users-table-container">
                        <table class="users-table">
                            <thead>
                                <tr><th>Usuario</th><th>Publicaciones Rechazadas</th></tr>
                            </thead>
                            <tbody>
                                <?php foreach ($topRechazados as $usuario): ?>
                                <tr>
                                    <td><?= htmlspecialchars($usuario['nombre']) ?></td>
                                    <td><span class="badge-rechazadas"><?= $usuario['rechazadas'] ?></span></td>
                                </tr>
                                <?php endforeach; ?>
                                <?php if (empty($topRechazados)): ?>
                                <tr><td colspan="2">Sin datos disponibles</td></tr>
                                <?php endif; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- Contenedor de publicaciones pendientes -->
            <div class="feed-container" id="feedContainer">
                <div class="loading-spinner">Cargando publicaciones pendientes...</div>
            </div>

            <!-- Tabla de usuarios (visible solo en sección usuarios) -->
            <div id="usersContent" style="display: none;">
            <div style="display: flex; justify-content: flex-end; margin-bottom: 15px;">
                <button class="btn-print" onclick="printUsersList()">
                <i class="fas fa-print"></i> Imprimir Lista de Usuarios
                </button>
            </div>
            <div class="users-table-container">
                <table class="users-table" id="usersTable">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nombre</th>
                            <th>Correo</th>
                            <th>Teléfono</th>
                            <th>Carrera</th>
                            <th>Total Publicaciones</th>
                            <th>Aprobadas</th>
                            <th>Rechazadas</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="usersTableBody">
                    <tr><td colspan="9">Cargando usuarios...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Contenido de reportes -->
            <div id="reportesContent" style="display: none;">
                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-flag"></i> Publicaciones Reportadas</h3>
                        <button class="btn-print" onclick="printReportes()">
                            <i class="fas fa-print"></i> Imprimir Reporte
                        </button>
                    </div>
                    <div class="feed-container" id="reportesContainer">
                        <div class="loading-spinner">Cargando reportes...</div>
                    </div>
                </div>
            </div>
        </main>
    </div>

    <!-- Modal para ver detalle de usuario -->
    <div id="userDetailModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2>Detalle de Usuario</h2>
                <span class="close">&times;</span>
            </div>
            <div id="userDetailContent"></div>
        </div>
    </div>

    <script>
        const SESSION_USER = {
            nombre: '<?= addslashes($nombre) ?>',
            tipo: 'moderador'
        };
    </script>
    <script src="../JS/moderador.js"></script>
</body>
</html>