// JS/usuario.js
let currentSection = 'feed';
let currentPage = 1;
let isLoading = false;
let currentChatUserId = null;
let messageInterval = null;

document.addEventListener('DOMContentLoaded', () => {
    loadPublications();
    setupEventListeners();
    loadUserProfile();
    setupModalEvents();
    startMessagePolling();
});

function setupEventListeners() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            if (section) setActiveSection(section);
        });
    });
    
    document.getElementById('btnCreatePost')?.addEventListener('click', () => {
        document.getElementById('createPostModal').style.display = 'flex';
    });
    
    document.getElementById('btnFilter')?.addEventListener('click', () => {
        currentPage = 1;
        if (currentSection === 'feed') loadPublications();
    });
    
    document.getElementById('btnClearFilter')?.addEventListener('click', () => {
        document.getElementById('filter-materia').value = '';
        document.getElementById('filter-maestro').value = '';
        document.getElementById('filter-tipo').value = '';
        currentPage = 1;
        if (currentSection === 'feed') loadPublications();
    });
    
    document.getElementById('sendMessageBtn')?.addEventListener('click', sendMessage);
    document.getElementById('messageInput')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    document.getElementById('searchChat')?.addEventListener('input', filterConversations);
    
    document.getElementById('profileForm')?.addEventListener('submit', updateProfile);
    document.getElementById('passwordForm')?.addEventListener('submit', updatePassword);
}

function setActiveSection(section) {
    currentSection = section;
    currentPage = 1;
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === section) link.classList.add('active');
    });
    
    const titles = {
        'feed': 'Feed de Estudio',
        'mis-publicaciones': 'Mis Publicaciones',
        'mensajes': 'Mensajes',
        'perfil': 'Mi Perfil'
    };
    document.getElementById('section-title').textContent = titles[section];
    
    // Mostrar/ocultar contenedores
    document.getElementById('feedContainer').style.display = 
    (section === 'feed' || section === 'mis-publicaciones') ? 'flex' : 'none';
    document.getElementById('mensajesContainer').style.display = section === 'mensajes' ? 'flex' : 'none';
    document.getElementById('perfilContainer').style.display = section === 'perfil' ? 'block' : 'none';
    
    document.querySelector('.filters-section').style.display = section === 'feed' ? 'flex' : 'none';
    document.getElementById('btnCreatePost').style.display = section === 'feed' ? 'flex' : 'none';
    
    if (section === 'feed') {
        loadPublications();
    } else if (section === 'mis-publicaciones') {
        loadMyPublications();
    } else if (section === 'mensajes') {
        loadConversations();
    } else if (section === 'perfil') {
        loadUserProfile();
    }
}

function loadPublications() {
    const container = document.getElementById('feedContainer');
    container.innerHTML = '<div class="loading-spinner">Cargando publicaciones...</div>';
    
    const filters = {
        materia: document.getElementById('filter-materia')?.value || '',
        maestro: document.getElementById('filter-maestro')?.value || '',
        tipo: document.getElementById('filter-tipo')?.value || '',
        page: currentPage
    };
    
    fetch('../Controller/get_approved_publications.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters)
    })
    .then(response => response.json())
    .then(data => {
        container.innerHTML = '';
        if (data.posts && data.posts.length > 0) {
            data.posts.forEach(post => {
                container.appendChild(createPostCard(post));
            });
        } else {
            container.innerHTML = '<div class="loading-spinner">No hay publicaciones disponibles</div>';
        }
        isLoading = false;
    })
    .catch(error => {
        container.innerHTML = '<div class="loading-spinner">Error al cargar publicaciones</div>';
    });
}

function createPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    
    // Verificar si tiene archivo
    const tieneArchivo = post.archivo && post.archivo !== null && post.archivo !== '';
    const nombreArchivo = post.nombre_archivo || (post.archivo ? post.archivo.split('/').pop() : '');
    
    card.innerHTML = `
        <div class="post-header">
            <h3 class="post-title">📄 ${escapeHtml(post.titulo)}</h3>
            <span class="post-status status-aprobado">✓ Aprobado</span>
        </div>
        <div class="post-meta">
            <span><i class="fas fa-book"></i> ${escapeHtml(post.materia || 'Sin materia')}</span>
            <span><i class="fas fa-chalkboard-teacher"></i> ${escapeHtml(post.maestro || 'No especificado')}</span>
            <span><i class="fas fa-tag"></i> ${escapeHtml(post.tipo_material || 'General')}</span>
            <span><i class="fas fa-user"></i> ${escapeHtml(post.autor)}</span>
            <span><i class="fas fa-calendar"></i> ${formatDate(post.fecha_creacion)}</span>
        </div>
        <div class="post-content">
            <strong>Descripción:</strong><br>
            ${escapeHtml(post.contenido)}
        </div>
        <div class="post-footer">
            ${tieneArchivo ? `
                <button class="btn-download" onclick="downloadFile(${post.id_post})">
                    <i class="fas fa-download"></i> Descargar archivo: ${escapeHtml(nombreArchivo)}
                </button>
            ` : '<span></span>'}
            <button class="btn-report" onclick="openReportModal(${post.id_post})">
                <i class="fas fa-flag"></i> Reportar
            </button>
        </div>
    `;
    return card;
}

function loadMyPublications() {
    const container = document.getElementById('feedContainer');
    container.innerHTML = '<div class="loading-spinner">Cargando tus publicaciones...</div>';
    
    fetch(`../Controller/get_my_publications.php?user_id=${SESSION_USER.id_us}`)
        .then(response => response.json())
        .then(data => {
            container.innerHTML = '';
            console.log('Mis publicaciones:', data); // Para depurar
            
            if (data.posts && data.posts.length > 0) {
                // Mostrar contador
                const counter = document.createElement('div');
                counter.className = 'my-posts-counter';
                const pendientes = data.posts.filter(p => p.estatus === 'Pendiente').length;
                const aprobadas = data.posts.filter(p => p.estatus === 'Aprobado').length;
                const rechazadas = data.posts.filter(p => p.estatus === 'Rechazado').length;
                counter.innerHTML = `
                    <i class="fas fa-chart-simple"></i> 
                    Has publicado ${data.posts.length} material(es): 
                    <span style="color: #f0a500;">${pendientes} pendientes</span> | 
                    <span style="color: #28a745;">${aprobadas} aprobados</span> | 
                    <span style="color: #e05c6c;">${rechazadas} rechazados</span>
                `;
                container.appendChild(counter);
                
                data.posts.forEach(post => {
                    container.appendChild(createMyPostCard(post));
                });
            } else {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-cloud-upload-alt" style="font-size: 3rem; color: var(--green-primary); margin-bottom: 16px; display: block;"></i>
                        <h3>📭 Aún no has publicado nada</h3>
                        <p>Comparte tus apuntes, tareas o materiales de estudio con la comunidad</p>
                        <button class="btn-create-post" onclick="document.getElementById('btnCreatePost').click()">
                            <i class="fas fa-plus"></i> Compartir mi primer material
                        </button>
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error:', error);
            container.innerHTML = '<div class="loading-spinner">Error al cargar tus publicaciones</div>';
        });
}

function createMyPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    
    let statusClass = '', statusText = '', statusIcon = '';
    
    if (post.estatus === 'Pendiente') {
        statusClass = 'status-pendiente';
        statusText = 'Pendiente de revisión';
        statusIcon = '⏳';
    } else if (post.estatus === 'Aprobado') {
        statusClass = 'status-aprobado';
        statusText = 'Aprobado';
        statusIcon = '✅';
    } else {
        statusClass = 'status-rechazado';
        statusText = 'Rechazado';
        statusIcon = '❌';
    }
    
    card.innerHTML = `
        <div class="post-header">
            <h3 class="post-title">📄 ${escapeHtml(post.titulo)}</h3>
            <span class="post-status ${statusClass}">${statusIcon} ${statusText}</span>
        </div>
        <div class="post-meta">
            <span><i class="fas fa-book"></i> ${escapeHtml(post.materia || 'Sin materia')}</span>
            <span><i class="fas fa-chalkboard-teacher"></i> ${escapeHtml(post.maestro || 'No especificado')}</span>
            <span><i class="fas fa-tag"></i> ${escapeHtml(post.tipo_material || 'General')}</span>
            <span><i class="fas fa-calendar"></i> ${formatDate(post.fecha_creacion)}</span>
        </div>
        <div class="post-content">
            <strong>Descripción:</strong><br>
            ${escapeHtml(post.contenido)}
        </div>
        ${post.archivo ? `
            <div class="post-footer">
                <button class="btn-download" onclick="downloadFile(${post.id_post})">
                    <i class="fas fa-download"></i> Descargar archivo adjunto
                </button>
            </div>
        ` : '<div class="post-footer"><span></span></div>'}
        ${post.estatus === 'Rechazado' && post.motivo_rechazo ? `
            <div class="rejection-reason">
                <i class="fas fa-info-circle"></i>
                <strong>Motivo del rechazo:</strong><br>
                ${escapeHtml(post.motivo_rechazo)}
            </div>
        ` : ''}
    `;
    return card;
}

// ========== MENSAJERÍA ==========
function loadConversations() {
    fetch(`../Controller/get_conversations.php?user_id=${SESSION_USER.id_us}`)
        .then(response => response.json())
        .then(data => {
            const list = document.getElementById('conversationsList');
            if (data.conversations && data.conversations.length > 0) {
                list.innerHTML = data.conversations.map(conv => `
                    <div class="conversation-item" data-user-id="${conv.user_id}" onclick="selectConversation(${conv.user_id}, '${escapeHtml(conv.nombre)}')">
                        <div class="conv-avatar">
                            <i class="fas fa-user-circle"></i>
                        </div>
                        <div class="conv-info">
                            <div class="conv-name">${escapeHtml(conv.nombre)}</div>
                            <div class="conv-last-msg">${escapeHtml(conv.last_message || 'Sin mensajes')}</div>
                        </div>
                        ${conv.unread_count > 0 ? `<div class="conv-unread">${conv.unread_count}</div>` : ''}
                    </div>
                `).join('');
                updateMessageBadge(data.total_unread);
            } else {
                list.innerHTML = '<div class="loading-spinner">No hay conversaciones aún. Busca un usuario para empezar a chatear.</div>';
            }
        });
}

function selectConversation(userId, userName) {
    currentChatUserId = userId;
    document.getElementById('chatHeader').innerHTML = `<i class="fas fa-comment-dots"></i> Chateando con: <strong>${escapeHtml(userName)}</strong>`;
    document.getElementById('chatMessages').innerHTML = '<div class="loading-spinner">Cargando mensajes...</div>';
    document.querySelector('.chat-input-area').style.display = 'flex';
    
    loadMessages(userId);
}

function loadMessages(userId) {
    fetch(`../Controller/get_messages.php?user_id=${SESSION_USER.id_us}&other_user_id=${userId}`)
        .then(response => response.json())
        .then(data => {
            const container = document.getElementById('chatMessages');
            if (data.messages && data.messages.length > 0) {
                container.innerHTML = data.messages.map(msg => `
                    <div class="message ${msg.sender_id === SESSION_USER.id_us ? 'message-sent' : 'message-received'}">
                        <div class="message-text">${escapeHtml(msg.mensaje)}</div>
                        <div class="message-time">${formatTime(msg.fecha_envio)}</div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<div class="empty-chat">No hay mensajes aún. ¡Envía el primero!</div>';
            }
            container.scrollTop = container.scrollHeight;
            
            // Marcar como leídos
            markAsRead(userId);
        });
}

function sendMessage() {
    const message = document.getElementById('messageInput').value.trim();
    if (!message || !currentChatUserId) return;
    
    fetch('../Controller/send_message.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            sender_id: SESSION_USER.id_us,
            receiver_id: currentChatUserId,
            mensaje: message
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('messageInput').value = '';
            loadMessages(currentChatUserId);
            loadConversations();
        }
    });
}

function markAsRead(otherUserId) {
    fetch('../Controller/mark_messages_read.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: SESSION_USER.id_us,
            other_user_id: otherUserId
        })
    });
}

function updateMessageBadge(totalUnread) {
    const badge = document.getElementById('mensajesBadge');
    if (totalUnread > 0) {
        badge.textContent = totalUnread > 9 ? '9+' : totalUnread;
        badge.style.display = 'inline-block';
    } else {
        badge.style.display = 'none';
    }
}

function startMessagePolling() {
    messageInterval = setInterval(() => {
        if (currentSection === 'mensajes') {
            if (currentChatUserId) {
                loadMessages(currentChatUserId);
            }
            loadConversations();
        } else {
            // Solo verificar badge
            fetch(`../Controller/get_unread_count.php?user_id=${SESSION_USER.id_us}`)
                .then(response => response.json())
                .then(data => updateMessageBadge(data.unread_count));
        }
    }, 5000);
}

function filterConversations() {
    const searchTerm = document.getElementById('searchChat').value.toLowerCase();
    const items = document.querySelectorAll('.conversation-item');
    items.forEach(item => {
        const name = item.querySelector('.conv-name')?.textContent.toLowerCase() || '';
        item.style.display = name.includes(searchTerm) ? 'flex' : 'none';
    });
}

// ========== PERFIL ==========
function loadUserProfile() {
    fetch(`../Controller/get_user_profile.php?user_id=${SESSION_USER.id_us}`)
        .then(response => response.json())
        .then(data => {
            if (data.user) {
                document.getElementById('profile-nombre').value = data.user.nombre || '';
                document.getElementById('profile-correo').value = data.user.correo || '';
                document.getElementById('profile-telefono').value = data.user.telefono || '';
                document.getElementById('profile-carrera').value = data.user.carrera || '';
                document.getElementById('userNameDisplay').textContent = data.user.nombre || SESSION_USER.nombre;
            }
        });
}

function updateProfile(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('user_id', SESSION_USER.id_us);
    formData.append('nombre', document.getElementById('profile-nombre').value);
    formData.append('correo', document.getElementById('profile-correo').value);
    formData.append('telefono', document.getElementById('profile-telefono').value);
    
    fetch('../Controller/update_profile.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Perfil actualizado correctamente', 'success');
            document.getElementById('userNameDisplay').textContent = document.getElementById('profile-nombre').value;
        } else {
            showNotification(data.error || 'Error al actualizar', 'error');
        }
    });
}

function updatePassword(e) {
    e.preventDefault();
    const currentPwd = document.getElementById('current-password').value;
    const newPwd = document.getElementById('new-password').value;
    const confirmPwd = document.getElementById('confirm-password').value;
    
    if (newPwd !== confirmPwd) {
        showNotification('Las contraseñas nuevas no coinciden', 'error');
        return;
    }
    if (newPwd.length < 8) {
        showNotification('La nueva contraseña debe tener al menos 8 caracteres', 'error');
        return;
    }
    
    fetch('../Controller/update_password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: SESSION_USER.id_us,
            current_password: currentPwd,
            new_password: newPwd
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Contraseña actualizada correctamente', 'success');
            document.getElementById('passwordForm').reset();
        } else {
            showNotification(data.error || 'Error al cambiar contraseña', 'error');
        }
    });
}

// ========== REPORTAR PUBLICACIÓN ==========
let currentReportPostId = null;

function openReportModal(postId) {
    currentReportPostId = postId;
    document.getElementById('reportModal').style.display = 'flex';
}

function submitReport() {
    const motivo = document.getElementById('report-motivo').value.trim();
    if (!motivo) {
        showNotification('Por favor describe el motivo del reporte', 'error');
        return;
    }
    
    fetch('../Controller/report_post.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            post_id: currentReportPostId,
            user_id: SESSION_USER.id_us,
            motivo: motivo
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification('Reporte enviado correctamente, será revisado por un moderador', 'success');
            document.getElementById('reportModal').style.display = 'none';
            document.getElementById('report-motivo').value = '';
            currentReportPostId = null;
        } else {
            showNotification(data.error || 'Error al enviar reporte', 'error');
        }
    });
}

// ========== FUNCIONES UTILITARIAS ==========
function downloadFile(postId) {
    window.location.href = `../Controller/download_file.php?id=${postId}`;
}

let isSubmitting = false; // Variable global para evitar envíos múltiples

function submitPost() {
    if (isSubmitting) {
        showNotification('Ya se está enviando tu publicación, espera...', 'warning');
        return;
    }
    
    const titulo = document.getElementById('post-titulo').value.trim();
    const descripcion = document.getElementById('post-descripcion').value.trim();
    const materia = document.getElementById('post-materia').value.trim();
    const tipoMaterial = document.getElementById('post-tipo').value.trim();
    
    if (!titulo || !descripcion || !materia || !tipoMaterial) {
        showNotification('Completa todos los campos obligatorios (*)', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('titulo', titulo);
    formData.append('descripcion', descripcion);
    formData.append('materia', materia);
    formData.append('maestro', document.getElementById('post-maestro').value.trim() || '');
    formData.append('plan_estudio', document.getElementById('post-plan').value.trim() || '');
    formData.append('tipo_material', tipoMaterial);
    formData.append('user_id', SESSION_USER.id_us);
    
    const archivo = document.getElementById('post-archivo').files[0];
    if (archivo) {
        if (archivo.size > 10 * 1024 * 1024) {
            showNotification('El archivo no debe superar los 10MB', 'error');
            return;
        }
        formData.append('archivo', archivo);
    }
    
    isSubmitting = true;
    const submitBtn = document.querySelector('#createPostForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Publicando...';
    submitBtn.disabled = true;
    
    fetch('../Controller/create_post.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            // Cerrar modal
            document.getElementById('createPostModal').style.display = 'none';
            // Limpiar formulario
            document.getElementById('createPostForm').reset();
            // Mostrar mensaje de éxito
            showNotification('✓ ¡Publicación enviada a revisión! El moderador la revisará pronto.', 'success');
            // Recargar feed y mis publicaciones
            if (currentSection === 'feed') {
                loadPublications();
            } else if (currentSection === 'mis-publicaciones') {
                loadMyPublications();
            }
        } else {
            showNotification(data.error || 'Error al crear publicación', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error de conexión al crear publicación', 'error');
    })
    .finally(() => {
        isSubmitting = false;
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function setupModalEvents() {
    const closeBtn = document.querySelector('#createPostModal .close');
    if (closeBtn) closeBtn.onclick = () => document.getElementById('createPostModal').style.display = 'none';
    
    const closeReport = document.querySelector('#reportModal .close-report');
    if (closeReport) closeReport.onclick = () => document.getElementById('reportModal').style.display = 'none';
    
    const form = document.getElementById('createPostForm');
    if (form) form.addEventListener('submit', (e) => { e.preventDefault(); submitPost(); });
    
    window.onclick = (e) => {
        if (e.target.classList.contains('modal')) e.target.style.display = 'none';
    };
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('es-MX');
}

function formatTime(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed; bottom: 20px; right: 20px;
        background: ${type === 'success' ? '#28a745' : '#e05c6c'};
        color: white; padding: 12px 24px; border-radius: 8px;
        z-index: 2000; animation: fadeInOut 3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Buscar usuarios para chatear
document.getElementById('btnNewChat')?.addEventListener('click', () => {
    document.getElementById('searchUserModal').style.display = 'flex';
    document.getElementById('searchUserName').value = '';
    document.getElementById('searchResults').innerHTML = '';
});

document.querySelector('.close-search')?.addEventListener('click', () => {
    document.getElementById('searchUserModal').style.display = 'none';
});

document.getElementById('btnSearchUser')?.addEventListener('click', searchUsers);
document.getElementById('searchUserName')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchUsers();
});

function searchUsers() {
    const searchTerm = document.getElementById('searchUserName').value.trim();
    if (searchTerm.length < 2) {
        showNotification('Escribe al menos 2 caracteres para buscar', 'warning');
        return;
    }
    
    fetch(`../Controller/search_users.php?q=${encodeURIComponent(searchTerm)}&exclude=${SESSION_USER.id_us}`)
        .then(response => response.json())
        .then(data => {
            const resultsDiv = document.getElementById('searchResults');
            if (data.users && data.users.length > 0) {
                resultsDiv.innerHTML = data.users.map(user => `
                    <div class="user-search-result">
                        <div>
                            <strong>${escapeHtml(user.nombre)}</strong><br>
                            <small style="color: var(--text-gray);">${escapeHtml(user.carrera || 'Sin carrera')}</small>
                        </div>
                        <button class="btn-start-chat" onclick="startChatWith(${user.id_us}, '${escapeHtml(user.nombre)}')">
                            <i class="fas fa-comment"></i> Chat
                        </button>
                    </div>
                `).join('');
            } else {
                resultsDiv.innerHTML = '<div class="loading-spinner">No se encontraron usuarios</div>';
            }
        });
}

function startChatWith(userId, userName) {
    // Cerrar modal
    document.getElementById('searchUserModal').style.display = 'none';
    // Cambiar a sección de mensajes si no está
    if (currentSection !== 'mensajes') {
        setActiveSection('mensajes');
    }
    // Seleccionar la conversación
    setTimeout(() => {
        selectConversation(userId, userName);
    }, 500);
}

function downloadFile(postId) {
    if (!postId) {
        showNotification('Error: No se pudo identificar el archivo', 'error');
        return;
    }
    window.location.href = `../Controller/download_file.php?id=${postId}`;
}

// Configurar vista previa de archivo
function setupFilePreview() {
    const fileInput = document.getElementById('post-archivo');
    const filePreview = document.getElementById('filePreview');
    const fileNameSpan = document.getElementById('fileName');
    const removeBtn = document.getElementById('removeFileBtn');
    
    if (fileInput) {
        fileInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const file = this.files[0];
                fileNameSpan.textContent = `📎 ${file.name} (${(file.size / 1024).toFixed(2)} KB)`;
                filePreview.style.display = 'flex';
            } else {
                filePreview.style.display = 'none';
            }
        });
    }
    
    if (removeBtn) {
        removeBtn.addEventListener('click', function() {
            fileInput.value = '';
            filePreview.style.display = 'none';
        });
    }
}

// Llamar a esta función en DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    loadPublications();
    setupEventListeners();
    loadUserProfile();
    setupModalEvents();
    startMessagePolling();
    setupFilePreview(); // Agregar esta línea
});

// Cerrar modal de búsqueda
document.querySelector('.close-search')?.addEventListener('click', () => {
    document.getElementById('searchUserModal').style.display = 'none';
});

window.onclick = (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
};