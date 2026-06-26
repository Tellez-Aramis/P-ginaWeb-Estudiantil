// JS/feed.js
let currentSection = 'feed';
let currentPage = 1;
let isLoading = false;

// Inicializar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    loadPublications();
    setupEventListeners();
    setupModalEvents();
});

function setupEventListeners() {
    // Navegación del sidebar
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            if (section) {
                setActiveSection(section);
            }
        });
    });
    
    // Botón de nueva publicación
    const btnCreate = document.getElementById('btnCreatePost');
    if (btnCreate) {
        btnCreate.addEventListener('click', () => {
            openCreatePostModal();
        });
    }
    
    // Botones de filtro
    const btnFilter = document.getElementById('btnFilter');
    if (btnFilter) {
        btnFilter.addEventListener('click', () => {
            currentPage = 1;
            loadPublications();
        });
    }
    
    const btnClear = document.getElementById('btnClearFilter');
    if (btnClear) {
        btnClear.addEventListener('click', () => {
            clearFilters();
        });
    }
    
    // Scroll infinito
    window.addEventListener('scroll', () => {
        if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500) {
            if (!isLoading) {
                currentPage++;
                loadPublications(true);
            }
        }
    });
}

function setActiveSection(section) {
    currentSection = section;
    currentPage = 1;
    
    // Actualizar clase active en navegación
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === section) {
            link.classList.add('active');
        }
    });
    
    // Actualizar título
    const titles = {
        'feed': 'Publicaciones',
        'mis-publicaciones': 'Mis Publicaciones',
        'mensajes': 'Mensajes',
        'perfil': 'Administrar Perfil'
    };
    document.getElementById('section-title').textContent = titles[section] || 'Publicaciones';
    
    // Ocultar botón crear publicación en secciones que no son feed
    const btnCreate = document.getElementById('btnCreatePost');
    if (btnCreate) {
        btnCreate.style.display = section === 'feed' ? 'flex' : 'none';
    }
    
    // Cargar contenido según sección
    if (section === 'feed') {
        loadPublications();
    } else if (section === 'mis-publicaciones') {
        loadMyPublications();
    } else if (section === 'mensajes') {
        loadMessages();
    } else if (section === 'perfil') {
        loadProfile();
    }
}

function loadPublications(append = false) {
    const container = document.getElementById('feedContainer');
    if (!append) {
        container.innerHTML = '<div class="loading-spinner">Cargando publicaciones...</div>';
    }
    
    const filters = getFilters();
    filters.section = currentSection;
    filters.page = currentPage;
    
    fetch('../Controller/get_publications.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters)
    })
    .then(response => response.json())
    .then(data => {
        if (!append) {
            container.innerHTML = '';
        }
        
        if (data.posts && data.posts.length > 0) {
            data.posts.forEach(post => {
                container.appendChild(createPostCard(post));
            });
        } else if (!append) {
            container.innerHTML = '<div class="loading-spinner">No hay publicaciones disponibles</div>';
        }
        
        isLoading = false;
    })
    .catch(error => {
        console.error('Error:', error);
        container.innerHTML = '<div class="loading-spinner">Error al cargar publicaciones</div>';
    });
}

function createPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    
    const isModerator = SESSION_USER.tipo === 'moderador';
    const isPending = post.estatus === 'Pendiente';
    
    // Determinar clase de estatus
    let statusClass = '';
    let statusText = '';
    switch(post.estatus) {
        case 'Pendiente':
            statusClass = 'status-pendiente';
            statusText = ' Pendiente';
            break;
        case 'Aprobado':
            statusClass = 'status-aprobado';
            statusText = ' Aprobado';
            break;
        case 'Rechazado':
            statusClass = 'status-rechazado';
            statusText = ' Rechazado';
            break;
    }
    
    card.innerHTML = `
        <div class="post-header">
            <h3 class="post-title">${escapeHtml(post.titulo)}</h3>
            <span class="post-status ${statusClass}">${statusText}</span>
        </div>
        <div class="post-meta">
            <span><i class="fas fa-book"></i> ${escapeHtml(post.materia || 'Sin materia')}</span>
            <span><i class="fas fa-chalkboard-teacher"></i> ${escapeHtml(post.maestro || 'No especificado')}</span>
            <span><i class="fas fa-layer-group"></i> Plan ${escapeHtml(post.plan_estudio || 'N/A')}</span>
            <span><i class="fas fa-tag"></i> ${escapeHtml(post.tipo_material || 'General')}</span>
            <span><i class="fas fa-user"></i> ${escapeHtml(post.autor)}</span>
            <span><i class="fas fa-calendar"></i> ${formatDate(post.fecha_creacion)}</span>
        </div>
        <div class="post-content">
            ${escapeHtml(post.contenido)}
        </div>
        <div class="post-footer">
            ${post.archivo ? `
                <button class="btn-download" onclick="downloadFile(${post.id_post}, '${post.archivo}')">
                    <i class="fas fa-download"></i> Descargar archivo
                </button>
            ` : '<span></span>'}
            
            ${isModerator && isPending ? `
                <div class="moderator-actions">
                    <button class="btn-approve" onclick="moderatePost(${post.id_post}, 'aprobar')">
                        <i class="fas fa-check"></i> Aprobar
                    </button>
                    <button class="btn-reject" onclick="moderatePost(${post.id_post}, 'rechazar')">
                        <i class="fas fa-times"></i> Rechazar
                    </button>
                </div>
            ` : ''}
        </div>
    `;
    
    return card;
}

function getFilters() {
    return {
        materia: document.getElementById('filter-materia')?.value.trim() || '',
        maestro: document.getElementById('filter-maestro')?.value.trim() || '',
        plan: document.getElementById('filter-plan')?.value.trim() || '',
        tipo: document.getElementById('filter-tipo')?.value.trim() || ''
    };
}

function clearFilters() {
    document.getElementById('filter-materia').value = '';
    document.getElementById('filter-maestro').value = '';
    document.getElementById('filter-plan').value = '';
    document.getElementById('filter-tipo').value = '';
    currentPage = 1;
    loadPublications();
}

function openCreatePostModal() {
    const modal = document.getElementById('createPostModal');
    if (modal) {
        modal.style.display = 'flex';
        
        // Resetear formulario
        document.getElementById('createPostForm').reset();
    }
}

function setupModalEvents() {
    // Cerrar modal
    const closeBtn = document.querySelector('#createPostModal .close');
    if (closeBtn) {
        closeBtn.onclick = () => {
            document.getElementById('createPostModal').style.display = 'none';
        };
    }
    
    // Enviar formulario
    const form = document.getElementById('createPostForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            submitPost();
        });
    }
    
    // Cerrar modal de detalle
    const closeDetail = document.querySelector('#postDetailModal .close-detail');
    if (closeDetail) {
        closeDetail.onclick = () => {
            document.getElementById('postDetailModal').style.display = 'none';
        };
    }
}

function submitPost() {
    // Validar campos requeridos
    const titulo = document.getElementById('post-titulo').value.trim();
    const descripcion = document.getElementById('post-descripcion').value.trim();
    const materia = document.getElementById('post-materia').value.trim();
    const tipoMaterial = document.getElementById('post-tipo').value.trim();
    
    if (!titulo || !descripcion || !materia || !tipoMaterial) {
        showNotification('Por favor completa todos los campos obligatorios (*)', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('titulo', titulo);
    formData.append('descripcion', descripcion);
    formData.append('materia', materia);
    formData.append('maestro', document.getElementById('post-maestro').value.trim() || '');
    formData.append('plan_estudio', document.getElementById('post-plan').value.trim() || '');
    formData.append('tipo_material', tipoMaterial);
    
    const archivo = document.getElementById('post-archivo').files[0];
    if (archivo) {
        // Validar tamaño máximo (5MB)
        if (archivo.size > 5 * 1024 * 1024) {
            showNotification('El archivo no debe superar los 5MB', 'error');
            return;
        }
        formData.append('archivo', archivo);
    }
    
    // Mostrar loading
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
            document.getElementById('createPostModal').style.display = 'none';
            document.getElementById('createPostForm').reset();
            currentPage = 1;
            loadPublications();
            showNotification('¡Publicación creada exitosamente! Quedará visible tras la revisión del moderador.', 'success');
        } else {
            showNotification(data.error || 'Error al crear publicación', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error de conexión al crear publicación', 'error');
    })
    .finally(() => {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

function moderatePost(postId, action) {
    fetch('../Controller/moderate_post.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_id: postId, action: action })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(`Publicación ${action === 'aprobar' ? 'aprobada' : 'rechazada'} exitosamente`, 'success');
            loadPublications();
        } else {
            showNotification(data.error || 'Error al moderar', 'error');
        }
    });
}

function downloadFile(postId, filename) {
    window.location.href = `../Controller/download_file.php?id=${postId}`;
}

function loadMyPublications() {
    const container = document.getElementById('feedContainer');
    container.innerHTML = '<div class="loading-spinner">Cargando tus publicaciones...</div>';
    
    fetch('../Controller/get_my_publications.php')
        .then(response => response.json())
        .then(data => {
            container.innerHTML = '';
            if (data.posts && data.posts.length > 0) {
                data.posts.forEach(post => {
                    container.appendChild(createPostCard(post));
                });
            } else {
                container.innerHTML = '<div class="loading-spinner">No tienes publicaciones aún</div>';
            }
        });
}

function loadMessages() {
    const container = document.getElementById('feedContainer');
    container.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-envelope" style="font-size: 3rem; margin-bottom: 16px; display: block;"></i>
            Sección de mensajes en desarrollo<br>
            Pronto podrás comunicarte con otros estudiantes
        </div>
    `;
}

function loadProfile() {
    const container = document.getElementById('feedContainer');
    container.innerHTML = `
        <div class="loading-spinner">
            <i class="fas fa-user-cog" style="font-size: 3rem; margin-bottom: 16px; display: block;"></i>
            Configuración de perfil en desarrollo<br>
            Pronto podrás editar tu información
        </div>
    `;
}

function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-MX');
}

function showNotification(message, type) {
    // Crear notificación simple
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#e05c6c'};
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 2000;
        animation: fadeInOut 3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}