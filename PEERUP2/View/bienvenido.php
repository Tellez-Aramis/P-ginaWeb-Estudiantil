<?php
session_start();
require_once '../Model/conexion.php';

// Si no hay sesión, redirigir
if (!isset($_SESSION['user_id'])) {
    header("Location: ../View/login.html");
    exit();
}

$tipo   = $_GET['tipo'] ?? 'estudiante';
$nombre = $_SESSION['user_nombre'] ?? $_GET['nombre'] ?? 'Usuario';
$id_us  = $_SESSION['user_id'] ?? 1;
$nombre = htmlspecialchars($nombre);

// Obtener datos para filtros
try {
    $stmtMaterias = $conn->query("SELECT DISTINCT materia FROM publicaciones WHERE materia IS NOT NULL AND materia != '' ORDER BY materia");
    $materias = $stmtMaterias->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    $materias = [];
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PEERUP - Comunidad UPIICSA</title>
    <link rel="icon" type="image/x-icon" href="../Images/PEERUPPNG_VERDE.ico"/>
    <link rel="stylesheet" href="../CSS/feed.css">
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
                <span class="user-icon">🎓</span>
                <div>
                    <p class="welcome-text">Bienvenido,</p>
                    <p class="user-name" id="userNameDisplay"><?= $nombre ?></p>
                </div>
            </div>

            <nav class="sidebar-nav">
                <a href="#" class="nav-link active" data-section="feed">
                    <i class="fas fa-home"></i> Feed de Estudio
                </a>
                <a href="#" class="nav-link" data-section="mis-publicaciones">
                    <i class="fas fa-user-graduate"></i> Mis Publicaciones
                </a>
                <a href="#" class="nav-link" data-section="mensajes" id="mensajesLink">
                    <i class="fas fa-envelope"></i> Mensajes
                    <span class="badge" id="mensajesBadge" style="display: none;">0</span>
                </a>
                <a href="#" class="nav-link" data-section="perfil">
                    <i class="fas fa-user-cog"></i> Mi Perfil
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
                <h1 id="section-title">Feed de Estudio</h1>
                <button class="btn-create-post" id="btnCreatePost">
                    <i class="fas fa-plus"></i> Compartir Material
                </button>
            </div>

            <!-- Filtros -->
            <div class="filters-section">
                <div class="filter-group">
                    <label><i class="fas fa-book"></i> Materia</label>
                    <input type="text" id="filter-materia" placeholder="Buscar por materia...">
                </div>
                <div class="filter-group">
                    <label><i class="fas fa-chalkboard-teacher"></i> Profesor</label>
                    <input type="text" id="filter-maestro" placeholder="Buscar por profesor...">
                </div>
                <div class="filter-group">
                    <label><i class="fas fa-tag"></i> Tipo</label>
                    <input type="text" id="filter-tipo" placeholder="Apuntes, Tarea, Examen...">
                </div>
                <button class="btn-filter" id="btnFilter">
                    <i class="fas fa-search"></i> Buscar
                </button>
                <button class="btn-clear-filter" id="btnClearFilter">
                    <i class="fas fa-times"></i> Limpiar
                </button>
            </div>

            <!-- Feed de publicaciones -->
            <div class="feed-container" id="feedContainer">
                <div class="loading-spinner">Cargando publicaciones...</div>
            </div>

            <!-- Contenedor de mensajes (oculto inicialmente) -->
<div id="mensajesContainer" style="display: none;">
    <div class="chat-container">
        <div class="chat-sidebar">
            <h3><i class="fas fa-comments"></i> Conversaciones</h3>
            <div class="search-chat">
                <input type="text" id="searchChat" placeholder="Buscar en conversaciones...">
            </div>
            <button class="btn-new-chat" id="btnNewChat">
                <i class="fas fa-plus-circle"></i> Nueva conversación
            </button>
            <div class="conversations-list" id="conversationsList">
                <div class="loading-spinner">Cargando conversaciones...</div>
            </div>
        </div>
        <div class="chat-area">
            <div class="chat-header" id="chatHeader">
                <i class="fas fa-comment-dots"></i> Selecciona una conversación
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="empty-chat">Selecciona un usuario para comenzar a chatear</div>
            </div>
            <div class="chat-input-area" style="display: none;">
                <textarea id="messageInput" placeholder="Escribe tu mensaje... (máx 200 caracteres)" maxlength="200"></textarea>
                <button id="sendMessageBtn"><i class="fas fa-paper-plane"></i> Enviar</button>
            </div>
        </div>
    </div>
</div>

<!-- Modal para buscar usuarios -->
<div id="searchUserModal" class="modal">
    <div class="modal-content modal-small">
        <div class="modal-header">
            <h2><i class="fas fa-search"></i> Buscar Usuario</h2>
            <span class="close-search">&times;</span>
        </div>
        <div class="form-group">
            <label>Nombre del usuario</label>
            <input type="text" id="searchUserName" placeholder="Escribe el nombre...">
        </div>
        <button class="btn-submit-post" id="btnSearchUser">
            <i class="fas fa-search"></i> Buscar
        </button>
        <div id="searchResults" style="margin-top: 20px;"></div>
    </div>
</div>

            <!-- Contenedor de perfil (oculto inicialmente) -->
            <div id="perfilContainer" style="display: none;">
                <div class="profile-card">
                    <h2><i class="fas fa-user-circle"></i> Mi Perfil</h2>
                    <form id="profileForm">
                        <div class="form-group">
                            <label>Nombre completo</label>
                            <input type="text" id="profile-nombre" required>
                        </div>
                        <div class="form-group">
                            <label>Correo electrónico</label>
                            <input type="email" id="profile-correo" required>
                        </div>
                        <div class="form-group">
                            <label>Teléfono</label>
                            <input type="tel" id="profile-telefono" placeholder="Opcional">
                        </div>
                        <div class="form-group">
                            <label>Carrera</label>
                            <input type="text" id="profile-carrera" readonly disabled>
                        </div>
                        <button type="submit" class="btn-submit-post">Actualizar Perfil</button>
                    </form>
                    
                    <hr style="margin: 30px 0; border-color: var(--border-green);">
                    
                    <h3><i class="fas fa-lock"></i> Cambiar Contraseña</h3>
                    <form id="passwordForm">
                        <div class="form-group">
                            <label>Contraseña actual</label>
                            <input type="password" id="current-password" required>
                        </div>
                        <div class="form-group">
                            <label>Nueva contraseña</label>
                            <input type="password" id="new-password" required minlength="8">
                        </div>
                        <div class="form-group">
                            <label>Confirmar nueva contraseña</label>
                            <input type="password" id="confirm-password" required>
                        </div>
                        <button type="submit" class="btn-submit-post">Cambiar Contraseña</button>
                    </form>
                </div>
            </div>
        </main>
    </div>

    <!-- Modal para crear publicación - VERSIÓN MEJORADA -->
<div id="createPostModal" class="modal">
    <div class="modal-content">
        <div class="modal-header">
            <h2><i class="fas fa-cloud-upload-alt"></i> Compartir Material de Estudio</h2>
            <span class="close">&times;</span>
        </div>
        <form id="createPostForm" enctype="multipart/form-data">
            <div class="form-group">
                <label>Materia *</label>
                <input type="text" id="post-materia" required placeholder="Ej. Cálculo Diferencial, Programación Web...">
            </div>
            <div class="form-group">
                <label>Profesor (opcional)</label>
                <input type="text" id="post-maestro" placeholder="Nombre del profesor">
            </div>
            <div class="form-group">
                <label>Plan de Estudios (opcional)</label>
                <input type="text" id="post-plan" placeholder="Ej. 2018, 2022...">
            </div>
            <div class="form-group">
                <label>Tipo de Material *</label>
                <input type="text" id="post-tipo" required placeholder="Apuntes, Trabajo, Tarea, Examen, Guía...">
            </div>
            <div class="form-group">
                <label>Título *</label>
                <input type="text" id="post-titulo" required placeholder="Título descriptivo">
            </div>
            <div class="form-group">
                <label>Descripción *</label>
                <textarea id="post-descripcion" rows="4" required placeholder="Describe el contenido que estás compartiendo..."></textarea>
            </div>
            
            <!-- Área de archivo mejorada -->
            <div class="form-group">
                <label>Archivo Adjunto (opcional, máx 10MB)</label>
                <div class="file-input-area" id="fileInputArea">
                    <input type="file" id="post-archivo" accept=".pdf,.doc,.docx,.txt,.jpg,.png,.zip">
                    <div class="file-preview" id="filePreview" style="display: none;">
                        <span id="fileName"></span>
                        <button type="button" class="remove-file" id="removeFileBtn">✖</button>
                    </div>
                </div>
                <small style="color: #888;">Formatos permitidos: PDF, DOC, DOCX, TXT, JPG, PNG, ZIP</small>
            </div>

            <button type="submit" class="btn-submit-post">
                <i class="fas fa-paper-plane"></i> Enviar a Revisión
            </button>
        </form>
    </div>
</div>

    <!-- Modal para reportar publicación -->
    <div id="reportModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2>Reportar Publicación</h2>
                <span class="close-report">&times;</span>
            </div>
            <div class="form-group">
                <label>Motivo del reporte</label>
                <textarea id="report-motivo" rows="4" placeholder="Describe por qué consideras que esta publicación es inapropiada..."></textarea>
            </div>
            <button onclick="submitReport()" class="btn-submit-post" style="background: var(--danger);">
                <i class="fas fa-flag"></i> Enviar Reporte
            </button>
        </div>
    </div>

    <script>
    const SESSION_USER = {
        id_us: <?= $id_us ?>,
        nombre: '<?= addslashes($nombre) ?>',
        tipo: '<?= addslashes($tipo) ?>'
    };
    </script>
    <script src="../JS/usuario.js"></script>
</body>
</html>