// JS/moderador.js
let currentSection = 'revision';
let currentPage = 1;
let isLoading = false;

document.addEventListener('DOMContentLoaded', () => {
    loadPendingPublications();
    setupEventListeners();
    loadUsers();
    loadReportes();
});

function setupEventListeners() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            if (section) setActiveSection(section);
        });
    });
    
    document.getElementById('btnFilter')?.addEventListener('click', () => {
        currentPage = 1;
        if (currentSection === 'revision') loadPendingPublications();
    });
    
    document.getElementById('btnClearFilter')?.addEventListener('click', () => {
        document.getElementById('filter-materia').value = '';
        document.getElementById('filter-autor').value = '';
        currentPage = 1;
        if (currentSection === 'revision') loadPendingPublications();
    });
}

function setActiveSection(section) {
    currentSection = section;
    currentPage = 1;
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === section) link.classList.add('active');
    });
    
    const titles = {
        'revision': 'Revisar Publicaciones Pendientes',
        'dashboard': 'Estadísticas del Sistema',
        'usuarios': 'Gestionar Usuarios',
        'reportes': 'Reportes y Alertas'
    };
    document.getElementById('section-title').textContent = titles[section];
    
    // Mostrar/ocultar secciones
    document.getElementById('filtersSection').style.display = section === 'revision' ? 'flex' : 'none';
    document.getElementById('dashboardContent').style.display = section === 'dashboard' ? 'block' : 'none';
    document.getElementById('usersContent').style.display = section === 'usuarios' ? 'block' : 'none';
    document.getElementById('reportesContent').style.display = section === 'reportes' ? 'block' : 'none';
    document.getElementById('feedContainer').style.display = section === 'revision' ? 'flex' : 'none';
    
    if (section === 'revision') loadPendingPublications();
    else if (section === 'dashboard') updateDashboardStats();
}

function loadPendingPublications() {
    const container = document.getElementById('feedContainer');
    container.innerHTML = '<div class="loading-spinner">Cargando publicaciones pendientes...</div>';
    
    const filters = {
        materia: document.getElementById('filter-materia')?.value || '',
        autor: document.getElementById('filter-autor')?.value || '',
        page: currentPage
    };
    
    fetch('../Controller/get_pending_publications.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters)
    })
    .then(response => response.json())
    .then(data => {
        container.innerHTML = '';
        if (data.posts && data.posts.length > 0) {
            data.posts.forEach(post => {
                container.appendChild(createModeratorPostCard(post));
            });
        } else {
            container.innerHTML = '<div class="loading-spinner">No hay publicaciones pendientes de revisión</div>';
        }
    })
    .catch(error => {
        container.innerHTML = '<div class="loading-spinner">Error al cargar publicaciones</div>';
    });
}

function createModeratorPostCard(post) {
    const card = document.createElement('div');
    card.className = 'post-card';
    
    const tieneArchivo = post.archivo && post.archivo !== null && post.archivo !== '';
    const nombreArchivo = post.nombre_archivo || (post.archivo ? post.archivo.split('/').pop() : '');
    
    card.innerHTML = `
        <div class="post-header">
            <h3 class="post-title">📄 ${escapeHtml(post.titulo)}</h3>
            <span class="post-status status-pendiente">⏳ Pendiente de Revisión</span>
        </div>
        <div class="post-meta">
            <span><i class="fas fa-book"></i> Materia: ${escapeHtml(post.materia || 'N/E')}</span>
            <span><i class="fas fa-chalkboard-teacher"></i> Profesor: ${escapeHtml(post.maestro || 'N/E')}</span>
            <span><i class="fas fa-tag"></i> Tipo: ${escapeHtml(post.tipo_material || 'N/E')}</span>
            <span><i class="fas fa-user"></i> Autor: ${escapeHtml(post.autor)}</span>
            <span><i class="fas fa-calendar"></i> ${formatDate(post.fecha_creacion)}</span>
        </div>
        <div class="post-content">
            <strong>Descripción:</strong><br>
            ${escapeHtml(post.contenido)}
        </div>
        <div class="post-footer">
            ${tieneArchivo ? `
                <button class="btn-download" onclick="downloadFile(${post.id_post})">
                    <i class="fas fa-download"></i> Descargar: ${escapeHtml(nombreArchivo)}
                </button>
            ` : '<span></span>'}
            <div class="moderator-actions">
                <button class="btn-approve" onclick="moderatePost(${post.id_post}, 'aprobar')">
                    <i class="fas fa-check"></i> Aprobar
                </button>
                <button class="btn-reject" onclick="openRejectModal(${post.id_post})">
                    <i class="fas fa-times"></i> Rechazar
                </button>
            </div>
        </div>
    `;
    return card;
}

let isModerating = false;

let currentRejectPostId = null;

function openRejectModal(postId) {
    currentRejectPostId = postId;
    const motivo = prompt('📝 Indica el motivo del rechazo (se notificará al usuario):');
    if (motivo && motivo.trim().length >= 5) {
        moderatePostWithReason(currentRejectPostId, 'rechazar', motivo);
    } else if (motivo) {
        showNotification('El motivo debe tener al menos 5 caracteres', 'error');
    }
}

function moderatePost(postId, action) {
    if (action === 'rechazar') {
        openRejectModal(postId);
    } else {
        moderatePostWithReason(postId, action, null);
    }
}

function moderatePostWithReason(postId, action, motivo) {
    if (isModerating) {
        showNotification('Procesando solicitud anterior...', 'warning');
        return;
    }
    
    isModerating = true;
    
    // Mostrar loading
    const buttons = document.querySelectorAll(`button[onclick*="moderatePost(${postId}"]`);
    buttons.forEach(btn => {
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        btn.disabled = true;
    });
    
    fetch('../Controller/moderate_post.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            post_id: postId, 
            action: action, 
            motivo: motivo,
            moderador_id: 101
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showNotification(`✅ Publicación ${action === 'aprobar' ? 'aprobada' : 'rechazada'} correctamente`, 'success');
            loadPendingPublications();
            updatePendingBadge();
            if (currentSection === 'dashboard') {
                updateDashboardStats();
            }
        } else {
            showNotification(data.error || 'Error al moderar', 'error');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Error de conexión', 'error');
    })
    .finally(() => {
        isModerating = false;
        currentRejectPostId = null;
    });
}

function loadUsers() {
    fetch('../Controller/get_all_users.php')
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('usersTableBody');
            if (data.users && data.users.length > 0) {
                tbody.innerHTML = data.users.map(user => `
                    <tr>
                        <td>${user.id_us}</td>
                        <td>${escapeHtml(user.nombre)}</td>
                        <td>${escapeHtml(user.correo)}</td>
                        <td>${user.telefono || 'N/A'}</td>
                        <td>${escapeHtml(user.carrera || 'N/A')}</td>
                        <td><span class="badge-aprobadas">${user.total_publicaciones || 0}</span></td>
                        <td><span class="badge-aprobadas">${user.aprobadas || 0}</span></td>
                        <td><span class="badge-rechazadas">${user.rechazadas || 0}</span></td>
                        <td><button class="btn-view-user" onclick="viewUserDetail(${user.id_us})">Ver Detalle</button></td>
                    </tr>
                `).join('');
            } else {
                tbody.innerHTML = '<tr><td colspan="9">No hay usuarios registrados</td></tr>';
            }
        });
}

function loadReportes() {
    fetch('../Controller/get_reported_posts.php')
        .then(response => response.json())
        .then(data => {
            const container = document.getElementById('reportesContainer');
            if (data.reports && data.reports.length > 0) {
                container.innerHTML = data.reports.map(report => `
                    <div class="post-card">
                        <div class="post-header">
                            <h3 class="post-title">${escapeHtml(report.titulo)}</h3>
                            <span class="report-badge"><i class="fas fa-flag"></i> Reportado ${report.veces_reportado} veces</span>
                        </div>
                        <div class="post-meta">
                            <span><i class="fas fa-user"></i> Autor: ${escapeHtml(report.autor)}</span>
                            <span><i class="fas fa-calendar"></i> ${formatDate(report.fecha_creacion)}</span>
                        </div>
                        <div class="post-content">${escapeHtml(report.contenido)}</div>
                        <div class="post-footer">
                            <button class="btn-approve" onclick="moderatePost(${report.id_post}, 'aprobar')">Mantener</button>
                            <button class="btn-reject" onclick="moderatePost(${report.id_post}, 'rechazar')">Eliminar</button>
                        </div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<div class="loading-spinner">No hay publicaciones reportadas</div>';
            }
        });
}

function updateDashboardStats() {
    fetch('../Controller/get_dashboard_stats.php')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                document.querySelector('#dashboardContent .stat-card:nth-child(1) .stat-number').textContent = data.total_usuarios;
                document.querySelector('#dashboardContent .stat-card:nth-child(2) .stat-number').textContent = data.pendientes;
                document.querySelector('#dashboardContent .stat-card:nth-child(3) .stat-number').textContent = data.aprobadas;
                document.querySelector('#dashboardContent .stat-card:nth-child(4) .stat-number').textContent = data.rechazadas;
                document.getElementById('pendingBadge').textContent = data.pendientes;
            }
        });
}

function updatePendingBadge() {
    fetch('../Controller/get_pending_count.php')
        .then(response => response.json())
        .then(data => {
            document.getElementById('pendingBadge').textContent = data.count || 0;
        });
}

function printTopRechazados() {
    const content = document.querySelector('#dashboardContent .report-card').cloneNode(true);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html><head><title>Reporte - Usuarios con más rechazos</title>
        <style>body{font-family:Arial;padding:20px;} table{border-collapse:collapse;width:100%} th,td{border:1px solid #ddd;padding:8px;text-align:left}</style>
        </head><body>${content.innerHTML}</body></html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function printReportes() {
    const content = document.getElementById('reportesContainer').cloneNode(true);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html><head><title>Reporte - Publicaciones Reportadas</title>
        <style>body{font-family:Arial;padding:20px;} .post-card{border:1px solid #ddd;padding:15px;margin-bottom:15px}</style>
        </head><body>${content.innerHTML}</body></html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function downloadFile(postId) {
    window.location.href = `../Controller/download_file.php?id=${postId}`;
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

function printUsersList() {
    const table = document.getElementById('usersTable');
    const title = document.getElementById('section-title').textContent;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>PEERUP - Lista de Usuarios</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                }
                h1 {
                    color: #12a755;
                    text-align: center;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                }
                th, td {
                    border: 1px solid #ddd;
                    padding: 10px;
                    text-align: left;
                }
                th {
                    background: #12a755;
                    color: white;
                }
                .footer {
                    text-align: center;
                    margin-top: 30px;
                    font-size: 12px;
                    color: #666;
                }
            </style>
        </head>
        <body>
            <h1>PEERUP - ${title}</h1>
            <p>Fecha de generación: ${new Date().toLocaleString()}</p>
            ${table.outerHTML}
            <div class="footer">
                <p>Reporte generado desde el Panel de Moderador de PEERUP</p>
                <p>UPIICSA - Comunidad de apoyo académico</p>
            </div>
            <script>window.print();<{/script>}
        </body>
        </html>
    `);
    printWindow.document.close();
}

function printReportes() {
    const reports = document.querySelectorAll('#reportesContainer .post-card');
    if (reports.length === 0) {
        showNotification('No hay reportes para imprimir', 'warning');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    let reportsHtml = '';
    reports.forEach(report => {
        reportsHtml += report.outerHTML;
    });
    
    printWindow.document.write(`
        <html>
        <head>
            <title>PEERUP - Reportes de Publicaciones</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                }
                h1 {
                    color: #e05c6c;
                    text-align: center;
                }
                .post-card {
                    border: 1px solid #ddd;
                    padding: 15px;
                    margin-bottom: 15px;
                    border-radius: 8px;
                }
                .footer {
                    text-align: center;
                    margin-top: 30px;
                    font-size: 12px;
                    color: #666;
                }
            </style>
        </head>
        <body>
            <h1>PEERUP - Reportes de Contenido Inapropiado</h1>
            <p>Fecha de generación: ${new Date().toLocaleString()}</p>
            ${reportsHtml}
            <div class="footer">
                <p>Reporte generado desde el Panel de Moderador de PEERUP</p>
            </div>
            <script>window.print();</script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

function viewUserDetail(userId) {
    fetch(`../Controller/get_user_detail.php?user_id=${userId}`)
        .then(response => response.json())
        .then(data => {
            if (data.user) {
                const content = document.getElementById('userDetailContent');
                content.innerHTML = `
                    <div style="padding: 20px;">
                        <p><strong><i class="fas fa-user"></i> Nombre:</strong> ${escapeHtml(data.user.nombre)}</p>
                        <p><strong><i class="fas fa-envelope"></i> Correo:</strong> ${escapeHtml(data.user.correo)}</p>
                        <p><strong><i class="fas fa-phone"></i> Teléfono:</strong> ${data.user.telefono || 'No registrado'}</p>
                        <p><strong><i class="fas fa-graduation-cap"></i> Carrera:</strong> ${escapeHtml(data.user.carrera || 'No especificada')}</p>
                        <hr style="border-color: var(--border-green); margin: 15px 0;">
                        <h4>Estadísticas de publicaciones</h4>
                        <p><strong>Total publicaciones:</strong> ${data.user.total_publicaciones || 0}</p>
                        <p><strong>Aprobadas:</strong> <span style="color: #28a745;">${data.user.aprobadas || 0}</span></p>
                        <p><strong>Rechazadas:</strong> <span style="color: #e05c6c;">${data.user.rechazadas || 0}</span></p>
                        <p><strong>Pendientes:</strong> <span style="color: #f0a500;">${data.user.pendientes || 0}</span></p>
                    </div>
                `;
                document.getElementById('userDetailModal').style.display = 'flex';
            }
        });
}

// Cerrar modal de detalle
document.querySelector('#userDetailModal .close')?.addEventListener('click', () => {
    document.getElementById('userDetailModal').style.display = 'none';
});