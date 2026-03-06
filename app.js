// ===== DATA =====
const STUDENTS_DATA = [
  { id: 1, name: 'Mario Lira', email: 'mario@uni.edu', initials: 'ML', progress: 72 },
  { id: 2, name: 'Sofía Hernández', email: 'sofia@uni.edu', initials: 'SH', progress: 90 },
  { id: 3, name: 'Carlos Mendoza', email: 'carlos@uni.edu', initials: 'CM', progress: 45 },
  { id: 4, name: 'Ana García', email: 'ana@uni.edu', initials: 'AG', progress: 88 },
  { id: 5, name: 'Luis Pérez', email: 'luis@uni.edu', initials: 'LP', progress: 30 },
  { id: 6, name: 'María Torres', email: 'maria@uni.edu', initials: 'MT', progress: 65 },
];

const PROJECTS_DATA = {
  student: [
    { id: 1, name: 'Sistema de Inventarios', subject: 'Ingeniería de Software', status: 'in-progress', progress: 65, color: '#4f46e5', deadline: '2026-03-15' },
    { id: 2, name: 'App de Recetas', subject: 'Desarrollo Móvil', status: 'submitted', progress: 100, color: '#06b6d4', deadline: '2026-03-10' },
    { id: 3, name: 'Análisis de Datos COVID', subject: 'Ciencia de Datos', status: 'late', progress: 35, color: '#ef4444', deadline: '2026-03-01' },
    { id: 4, name: 'Red Social Académica', subject: 'Proyecto Integrador', status: 'reviewed', progress: 80, color: '#22c55e', deadline: '2026-03-20' },
  ],
  teacher: [
    { id: 10, name: 'Ingeniería de Software', students: 32, pending: 8, reviewed: 20, late: 4 },
    { id: 11, name: 'Desarrollo Móvil', students: 28, pending: 5, reviewed: 22, late: 1 },
    { id: 12, name: 'Ciencia de Datos', students: 25, pending: 12, reviewed: 10, late: 3 },
  ]
};

const DELIVERABLES = [
  { id: 1, name: 'Documento de Requerimientos.pdf', size: '2.4 MB', date: '28 Feb 2026', status: 'submitted' },
  { id: 2, name: 'Diagrama UML.png', size: '1.1 MB', date: '01 Mar 2026', status: 'submitted' },
  { id: 3, name: 'Prototipo v1.zip', size: '15.3 MB', date: '03 Mar 2026', status: 'submitted' },
  { id: 4, name: 'Avance Final.pdf', size: '—', date: 'Pendiente', status: 'pending' },
];

const NOTIFICATIONS = [
  { type: 'warning', icon: '⚠️', text: 'Entrega de "Análisis de Datos COVID" vence en 2 días', time: 'Hace 1 hora' },
  { type: 'success', icon: '✅', text: 'Tu entrega de "App de Recetas" fue calificada: 92/100', time: 'Hace 3 horas' },
  { type: 'info', icon: '💬', text: 'Ing. David comentó en tu proyecto "Sistema de Inventarios"', time: 'Hace 5 horas' },
  { type: 'danger', icon: '🔴', text: 'No has iniciado la entrega del "Avance Final"', time: 'Ayer' },
];

const MESSAGES = [
  { id: 1, from: 'Ing. David', initials: 'ID', preview: 'Revisé tu avance, excelente trabajo en el módulo...', time: '10:30 AM', unread: true },
  { id: 2, from: 'Carlos Mendoza', initials: 'CM', preview: '¿Puedes revisar el diagrama que subí al repo?', time: 'Ayer', unread: true },
  { id: 3, from: 'Equipo Proyecto', initials: 'EP', preview: 'Reunión mañana a las 3pm para revisar avances', time: 'Lun', unread: false },
  { id: 4, from: 'Soporte Técnico', initials: 'ST', preview: 'Tu ticket #1234 ha sido resuelto', time: '28 Feb', unread: false },
];

// ===== STATE =====
let currentUser = null; // { role: 'student'|'teacher', name, initials }
let currentView = 'dashboard';
let selectedProject = null;
let selectedStudent = null;
let selectedGrade = null;

// ===== HELPERS =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function statusBadge(status) {
  const map = {
    'in-progress': { label: 'En Progreso', color: 'blue' },
    'submitted': { label: 'Entregado', color: 'green' },
    'late': { label: 'Atrasado', color: 'red' },
    'reviewed': { label: 'Revisado', color: 'green' },
    'pending': { label: 'Pendiente', color: 'amber' },
    'graded': { label: 'Calificado', color: 'green' },
  };
  const s = map[status] || { label: status, color: 'blue' };
  return `<span class="status-badge ${s.color}"><span class="dot"></span>${s.label}</span>`;
}

function progressColor(p) {
  if (p >= 75) return 'green';
  if (p >= 40) return 'amber';
  return 'red';
}

function showToast(msg, type = 'success') {
  const c = $('.toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  t.innerHTML = `<span>${icons[type] || ''}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3000);
}

// ===== LOGIN =====
function initLogin() {
  const form = $('#login-form');
  const errorEl = $('#login-error');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#login-email').value.trim();
    const pass = $('#login-pass').value.trim();
    const role = $('#login-role').value;
    if (!email || !pass) {
      errorEl.textContent = 'Por favor completa todos los campos.';
      errorEl.classList.add('show');
      return;
    }
    if (!role) {
      errorEl.textContent = 'Selecciona tu rol antes de continuar.';
      errorEl.classList.add('show');
      return;
    }
    errorEl.classList.remove('show');
    if (role === 'student') {
      currentUser = { role: 'student', name: 'Mario Lira', initials: 'ML', email: 'mario@uni.edu' };
    } else {
      currentUser = { role: 'teacher', name: 'Ing. David', initials: 'ID', email: 'david@uni.edu' };
    }
    enterApp();
  });
}

function enterApp() {
  $('.login-page').style.display = 'none';
  $('.app-layout').classList.add('active');
  buildSidebar();
  navigate('dashboard');
}

// ===== SIDEBAR =====
function buildSidebar() {
  const isStudent = currentUser.role === 'student';
  const navItems = isStudent ? [
    { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
    { id: 'projects', icon: '📁', label: 'Mis Proyectos' },
    { id: 'calendar', icon: '📅', label: 'Calendario' },
    { id: 'messages', icon: '💬', label: 'Mensajes', badge: 2 },
    { id: 'notifications', icon: '🔔', label: 'Notificaciones', badge: 4 },
  ] : [
    { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
    { id: 'classes', icon: '👥', label: 'Mis Clases' },
    { id: 'pending', icon: '📋', label: 'Pendientes de Revisión', badge: 8 },
    { id: 'calendar', icon: '📅', label: 'Calendario' },
    { id: 'messages', icon: '💬', label: 'Mensajes', badge: 2 },
    { id: 'notifications', icon: '🔔', label: 'Notificaciones', badge: 3 },
  ];
  const globalItems = [
    { id: 'profile', icon: '👤', label: 'Mi Perfil' },
    { id: 'settings', icon: '⚙️', label: 'Configuración' },
    { id: 'help', icon: '❓', label: 'Ayuda / Soporte' },
  ];

  let html = '';
  navItems.forEach(n => {
    html += `<li class="nav-item" data-view="${n.id}" onclick="navigate('${n.id}')">
      <span class="nav-icon">${n.icon}</span>${n.label}
      ${n.badge ? `<span class="badge">${n.badge}</span>` : ''}
    </li>`;
  });
  html += `<div class="nav-section-label">General</div>`;
  globalItems.forEach(n => {
    html += `<li class="nav-item" data-view="${n.id}" onclick="navigate('${n.id}')">
      <span class="nav-icon">${n.icon}</span>${n.label}
    </li>`;
  });
  html += `<li class="nav-item" onclick="logout()" style="margin-top:8px;color:var(--danger);">
    <span class="nav-icon">🚪</span>Cerrar Sesión
  </li>`;
  $('#sidebar-nav-list').innerHTML = html;

  // user info
  $('#sidebar-user-name').textContent = currentUser.name;
  $('#sidebar-user-role').textContent = currentUser.role === 'student' ? 'Estudiante' : 'Docente';
  $('#sidebar-user-initials').textContent = currentUser.initials;
}

// ===== NAVIGATION =====
function navigate(view, data) {
  currentView = view;
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.view === view));
  const pc = $('#page-content');
  pc.className = 'page-content animate-fade';

  const renderers = {
    dashboard: currentUser.role === 'student' ? renderStudentDashboard : renderTeacherDashboard,
    projects: renderStudentProjects,
    'project-detail': () => renderProjectDetail(data),
    classes: renderTeacherClasses,
    'class-detail': () => renderClassDetail(data),
    pending: renderPendingReviews,
    'review': () => renderGradingView(data),
    calendar: renderCalendar,
    messages: renderMessages,
    notifications: renderNotifications,
    profile: renderProfile,
    settings: renderSettings,
    help: renderHelp,
    feedback: () => renderFeedback(data),
  };
  const r = renderers[view];
  if (r) r();
  updateTopbar(view);
}

function updateTopbar(view) {
  const titles = {
    dashboard: 'Dashboard', projects: 'Mis Proyectos', 'project-detail': 'Detalle del Proyecto',
    classes: 'Mis Clases', 'class-detail': 'Lista de Estudiantes', pending: 'Pendientes de Revisión',
    review: 'Revisión y Calificación', calendar: 'Calendario', messages: 'Mensajes',
    notifications: 'Notificaciones', profile: 'Mi Perfil', settings: 'Configuración',
    help: 'Ayuda / Soporte', feedback: 'Retroalimentación',
  };
  $('#topbar-title').textContent = titles[view] || 'Dashboard';
  const bc = $('#breadcrumb');
  let crumbs = `<a href="#" onclick="navigate('dashboard')">Inicio</a>`;
  if (view !== 'dashboard') crumbs += ` <span class="sep">›</span> <span>${titles[view]}</span>`;
  bc.innerHTML = crumbs;
}

// ===== STUDENT DASHBOARD =====
function renderStudentDashboard() {
  const pc = $('#page-content');
  const projects = PROJECTS_DATA.student;
  const totalProgress = Math.round(projects.reduce((a, p) => a + p.progress, 0) / projects.length);
  pc.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon blue">📁</div><div class="stat-text"><h3>${projects.length}</h3><p>Proyectos Activos</p></div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-text"><h3>${projects.filter(p=>p.status==='submitted'||p.status==='reviewed').length}</h3><p>Entregados</p></div></div>
      <div class="stat-card"><div class="stat-icon red">⚠️</div><div class="stat-text"><h3>${projects.filter(p=>p.status==='late').length}</h3><p>Atrasados</p></div></div>
      <div class="stat-card"><div class="stat-icon amber">📊</div><div class="stat-text"><h3>${totalProgress}%</h3><p>Progreso General</p></div></div>
    </div>
    <div class="section-grid">
      <div class="card">
        <div class="card-header"><h3>📁 Proyectos Activos</h3><button class="btn btn-secondary btn-sm" onclick="navigate('projects')">Ver todos</button></div>
        <div class="card-body"><div class="project-list">${projects.map(p => projectCard(p)).join('')}</div></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>🔔 Notificaciones Recientes</h3><button class="btn btn-secondary btn-sm" onclick="navigate('notifications')">Ver todas</button></div>
        <div class="card-body"><div class="notif-list">${NOTIFICATIONS.map(n => notifCard(n)).join('')}</div></div>
      </div>
    </div>`;
}

function projectCard(p) {
  return `<div class="project-item" onclick="navigate('project-detail', ${p.id})">
    <div class="project-color" style="background:${p.color}"></div>
    <div class="project-info">
      <h4>${p.name}</h4>
      <p>${p.subject}</p>
      <div class="progress-bar"><div class="fill ${progressColor(p.progress)}" style="width:${p.progress}%"></div></div>
    </div>
    <div class="project-meta">${statusBadge(p.status)}</div>
  </div>`;
}

function notifCard(n) {
  return `<div class="notif-item ${n.type}">
    <span class="notif-icon">${n.icon}</span>
    <div class="notif-content"><p>${n.text}</p><div class="time">${n.time}</div></div>
  </div>`;
}

// ===== STUDENT PROJECTS LIST =====
function renderStudentProjects() {
  const pc = $('#page-content');
  pc.innerHTML = `<div class="card"><div class="card-header"><h3>Todos mis Proyectos</h3></div>
    <div class="card-body"><div class="project-list">${PROJECTS_DATA.student.map(p => projectCard(p)).join('')}</div></div></div>`;
}

// ===== PROJECT DETAIL =====
function renderProjectDetail(projectId) {
  const p = PROJECTS_DATA.student.find(x => x.id === (projectId || 1)) || PROJECTS_DATA.student[0];
  selectedProject = p;
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="detail-header">
      <div><h2>${p.name}</h2><p class="subtitle">${p.subject} — Fecha límite: ${p.deadline}</p></div>
      <div class="detail-actions">
        ${statusBadge(p.status)}
        <button class="btn btn-secondary btn-sm" onclick="navigate('feedback', ${p.id})">💬 Ver Retroalimentación</button>
      </div>
    </div>
    <div class="detail-grid">
      <div>
        <div class="card" style="margin-bottom:20px">
          <div class="card-header"><h3>📎 Entregables</h3></div>
          <div class="card-body">
            <div class="deliverables-list">${DELIVERABLES.map(d => `
              <div class="deliverable-item">
                <div class="deliverable-icon">${d.status === 'pending' ? '⏳' : '📄'}</div>
                <div class="deliverable-info"><h4>${d.name}</h4><div class="meta">${d.size} · ${d.date}</div></div>
                ${statusBadge(d.status)}
              </div>`).join('')}
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3>📤 Subir Entregable</h3></div>
          <div class="card-body">
            <div class="upload-zone" id="upload-zone" onclick="simulateUpload()">
              <div class="icon">📁</div>
              <p>Arrastra tu archivo aquí o haz clic para seleccionar</p>
              <div class="hint">PDF, DOCX, ZIP, PNG — Máximo 50MB</div>
            </div>
          </div>
        </div>
      </div>
      <div class="info-panel">
        <div class="card">
          <div class="card-header"><h3>ℹ️ Información</h3></div>
          <div class="card-body">
            <div class="info-row"><span class="label">Estado</span><span class="value">${statusBadge(p.status)}</span></div>
            <div class="info-row"><span class="label">Progreso</span><span class="value">${p.progress}%</span></div>
            <div class="info-row"><span class="label">Fecha Límite</span><span class="value">${p.deadline}</span></div>
            <div class="info-row"><span class="label">Materia</span><span class="value">${p.subject}</span></div>
            <div class="progress-bar" style="margin-top:12px"><div class="fill ${progressColor(p.progress)}" style="width:${p.progress}%"></div></div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3>📜 Historial</h3></div>
          <div class="card-body">
            <div class="timeline">
              <div class="timeline-item"><div class="time">03 Mar 2026</div><p>Prototipo v1 subido</p></div>
              <div class="timeline-item"><div class="time">01 Mar 2026</div><p>Diagrama UML subido</p></div>
              <div class="timeline-item"><div class="time">28 Feb 2026</div><p>Documento de requerimientos entregado</p></div>
              <div class="timeline-item"><div class="time">20 Feb 2026</div><p>Proyecto creado</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

function simulateUpload() {
  showSuccessOverlay('¡Entregable Subido!', 'Tu archivo ha sido enviado exitosamente. El estado ha cambiado a "Entregado".');
}

function showSuccessOverlay(title, msg) {
  const ov = $('#success-overlay');
  ov.querySelector('h2').textContent = title;
  ov.querySelector('p').textContent = msg;
  ov.classList.add('show');
  setTimeout(() => ov.classList.remove('show'), 3000);
}

// ===== FEEDBACK =====
function renderFeedback(projectId) {
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="detail-header">
      <div><h2>💬 Retroalimentación</h2><p class="subtitle">Sistema de Inventarios — Ingeniería de Software</p></div>
      <div class="detail-actions"><button class="btn btn-secondary btn-sm" onclick="navigate('project-detail',1)">← Volver al Proyecto</button></div>
    </div>
    <div class="card">
      <div class="card-body">
        <div class="timeline">
          <div class="timeline-item"><div class="time">03 Mar 2026 — Ing. David</div><p><strong>Calificación: 88/100</strong></p><p style="margin-top:6px">Excelente avance en el prototipo. El diagrama UML está bien estructurado. Sugiero mejorar la documentación de los casos de uso para la próxima entrega.</p></div>
          <div class="timeline-item"><div class="time">28 Feb 2026 — Ing. David</div><p><strong>Calificación: 92/100</strong></p><p style="margin-top:6px">Muy buen documento de requerimientos. La sección de requerimientos no funcionales podría tener más detalle sobre seguridad.</p></div>
        </div>
      </div>
    </div>`;
}

// ===== TEACHER DASHBOARD =====
function renderTeacherDashboard() {
  const pc = $('#page-content');
  const classes = PROJECTS_DATA.teacher;
  const totalStudents = classes.reduce((a,c) => a + c.students, 0);
  const totalPending = classes.reduce((a,c) => a + c.pending, 0);
  const totalLate = classes.reduce((a,c) => a + c.late, 0);
  pc.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon purple">👥</div><div class="stat-text"><h3>${totalStudents}</h3><p>Estudiantes Totales</p></div></div>
      <div class="stat-card"><div class="stat-icon amber">📋</div><div class="stat-text"><h3>${totalPending}</h3><p>Entregas Pendientes</p></div></div>
      <div class="stat-card"><div class="stat-icon red">🔴</div><div class="stat-text"><h3>${totalLate}</h3><p>Entregas Atrasadas</p></div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div class="stat-text"><h3>${classes.reduce((a,c)=>a+c.reviewed,0)}</h3><p>Revisadas</p></div></div>
    </div>
    <div class="section-grid">
      <div class="card">
        <div class="card-header"><h3>👥 Mis Clases</h3><button class="btn btn-secondary btn-sm" onclick="navigate('classes')">Ver todas</button></div>
        <div class="card-body"><div class="project-list">${classes.map(c => `
          <div class="project-item" onclick="navigate('class-detail', ${c.id})">
            <div class="project-color" style="background:var(--primary)"></div>
            <div class="project-info"><h4>${c.name}</h4><p>${c.students} estudiantes · ${c.pending} pendientes · ${c.late} atrasados</p></div>
          </div>`).join('')}</div></div>
      </div>
      <div class="card">
        <div class="card-header"><h3>📋 Pendientes de Revisión</h3><button class="btn btn-secondary btn-sm" onclick="navigate('pending')">Ver todos</button></div>
        <div class="card-body"><div class="notif-list">
          ${STUDENTS_DATA.slice(0,4).map((s,i) => `<div class="notif-item ${['warning','info','danger','success'][i]}">
            <span class="notif-icon">${['📄','📎','⚠️','📁'][i]}</span>
            <div class="notif-content"><p><strong>${s.name}</strong> entregó "Avance ${i+1}" en Ingeniería de Software</p><div class="time">Hace ${i+1} horas</div></div>
          </div>`).join('')}
        </div></div>
      </div>
    </div>`;
}

// ===== TEACHER CLASSES =====
function renderTeacherClasses() {
  const pc = $('#page-content');
  pc.innerHTML = `<div class="card"><div class="card-header"><h3>Todas mis Clases</h3></div>
    <div class="card-body"><div class="project-list">${PROJECTS_DATA.teacher.map(c => `
      <div class="project-item" onclick="navigate('class-detail', ${c.id})">
        <div class="project-color" style="background:var(--primary)"></div>
        <div class="project-info"><h4>${c.name}</h4><p>${c.students} estudiantes · ${c.pending} pendientes</p></div>
      </div>`).join('')}</div></div></div>`;
}

// ===== CLASS DETAIL (student list) =====
function renderClassDetail(classId) {
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="detail-header">
      <div><h2>Ingeniería de Software</h2><p class="subtitle">32 estudiantes inscritos</p></div>
    </div>
    <div class="card"><div class="card-body" style="padding:0;overflow-x:auto">
      <table class="data-table">
        <thead><tr><th>Estudiante</th><th>Progreso</th><th>Estado</th><th>Última Entrega</th><th>Acción</th></tr></thead>
        <tbody>${STUDENTS_DATA.map(s => {
          const st = s.progress>=75?'submitted':s.progress>=40?'in-progress':'late';
          return `<tr>
            <td><div class="student-cell"><div class="avatar">${s.initials}</div><div><div style="font-weight:600">${s.name}</div><div style="font-size:0.75rem;color:var(--text-muted)">${s.email}</div></div></div></td>
            <td><div style="display:flex;align-items:center;gap:8px"><span>${s.progress}%</span><div class="progress-bar" style="width:80px"><div class="fill ${progressColor(s.progress)}" style="width:${s.progress}%"></div></div></div></td>
            <td>${statusBadge(st)}</td>
            <td style="font-size:0.82rem;color:var(--text-secondary)">03 Mar 2026</td>
            <td><button class="btn btn-secondary btn-sm" onclick="navigate('review', ${s.id})">📝 Revisar</button></td>
          </tr>`;
        }).join('')}</tbody>
      </table>
    </div></div>`;
}

// ===== PENDING REVIEWS =====
function renderPendingReviews() {
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="card"><div class="card-header"><h3>Entregas Pendientes de Revisión</h3></div>
    <div class="card-body" style="padding:0;overflow-x:auto">
      <table class="data-table">
        <thead><tr><th>Estudiante</th><th>Proyecto</th><th>Entrega</th><th>Fecha</th><th>Acción</th></tr></thead>
        <tbody>${STUDENTS_DATA.map((s,i) => `<tr>
          <td><div class="student-cell"><div class="avatar">${s.initials}</div><span>${s.name}</span></div></td>
          <td style="font-size:0.85rem">${['Sistema de Inventarios','App de Recetas','Análisis de Datos','Red Social','Sistema de Inventarios','App de Recetas'][i]}</td>
          <td style="font-size:0.85rem">${['Prototipo v1','Avance Final','Diagrama UML','Documento Req.','Avance 2','Prototipo'][i]}</td>
          <td style="font-size:0.82rem;color:var(--text-secondary)">0${i+1} Mar 2026</td>
          <td><button class="btn btn-secondary btn-sm" onclick="navigate('review', ${s.id})">📝 Revisar</button></td>
        </tr>`).join('')}</tbody>
      </table>
    </div></div>`;
}

// ===== GRADING VIEW =====
function renderGradingView(studentId) {
  const s = STUDENTS_DATA.find(x => x.id === (studentId || 1)) || STUDENTS_DATA[0];
  selectedStudent = s;
  selectedGrade = null;
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="detail-header">
      <div><h2>📝 Revisión: ${s.name}</h2><p class="subtitle">Sistema de Inventarios — Prototipo v1</p></div>
      <div class="detail-actions"><button class="btn btn-secondary btn-sm" onclick="navigate('pending')">← Volver</button></div>
    </div>
    <div class="grading-layout">
      <div class="card">
        <div class="card-header"><h3>📄 Entrega del Estudiante</h3></div>
        <div class="card-body">
          <div class="deliverable-item" style="margin-bottom:16px">
            <div class="deliverable-icon">📄</div>
            <div class="deliverable-info"><h4>Prototipo v1.zip</h4><div class="meta">15.3 MB · Subido: 03 Mar 2026</div></div>
            <button class="btn btn-secondary btn-sm">⬇️ Descargar</button>
          </div>
          <div class="info-row"><span class="label">Estudiante</span><span class="value">${s.name}</span></div>
          <div class="info-row"><span class="label">Progreso General</span><span class="value">${s.progress}%</span></div>
          <div class="info-row"><span class="label">Fecha de Entrega</span><span class="value">03 Mar 2026</span></div>
          <div class="progress-bar" style="margin-top:12px"><div class="fill ${progressColor(s.progress)}" style="width:${s.progress}%"></div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>✍️ Calificación y Comentarios</h3></div>
        <div class="card-body">
          <div class="feedback-form">
            <div>
              <label class="form-group"><span style="font-size:0.82rem;font-weight:600;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.5px">Calificación</span></label>
              <div class="grade-selector" id="grade-selector">
                ${[100,95,90,85,80,75,70,60,50].map(g => `<div class="grade-option" onclick="selectGrade(${g}, this)">${g}</div>`).join('')}
              </div>
            </div>
            <div class="form-group">
              <label>Comentarios</label>
              <textarea id="feedback-text" placeholder="Escribe tu retroalimentación aquí..."></textarea>
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-success" onclick="submitGrade()">✅ Enviar Calificación</button>
              <button class="btn btn-danger btn-sm" onclick="navigate('pending')">Cancelar</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

function selectGrade(grade, el) {
  selectedGrade = grade;
  $$('.grade-option').forEach(g => g.classList.remove('selected'));
  el.classList.add('selected');
}

function submitGrade() {
  if (!selectedGrade) { showToast('Selecciona una calificación', 'error'); return; }
  const text = $('#feedback-text').value.trim();
  if (!text) { showToast('Escribe un comentario', 'error'); return; }
  showSuccessOverlay('¡Calificación Enviada!', `${selectedStudent.name} recibió ${selectedGrade}/100. Se ha notificado al estudiante.`);
  setTimeout(() => navigate('pending'), 3200);
}

// ===== CALENDAR =====
function renderCalendar() {
  const pc = $('#page-content');
  const days = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  const events = { 5: 'amber', 10: 'red', 15: 'blue', 20: 'green', 25: 'amber' };
  let calDays = '';
  // Build March 2026 (starts on Sunday)
  for (let i = 0; i < 0; i++) calDays += `<div class="calendar-day other-month">${28+i}</div>`;
  for (let d = 1; d <= 31; d++) {
    const isToday = d === 5;
    const ev = events[d];
    calDays += `<div class="calendar-day ${isToday?'today':''}">
      ${d}${ev ? `<div class="event-dot" style="background:var(--${ev})"></div>` : ''}
    </div>`;
  }
  // Fill remaining
  for (let i = 1; i <= 4; i++) calDays += `<div class="calendar-day other-month">${i}</div>`;
  
  pc.innerHTML = `
    <div class="card" style="margin-bottom:20px">
      <div class="card-header"><h3>📅 Marzo 2026</h3></div>
      <div class="card-body">
        <div class="calendar-grid">
          ${days.map(d => `<div class="calendar-day-header">${d}</div>`).join('')}
          ${calDays}
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3>Próximos Eventos</h3></div>
      <div class="card-body"><div class="notif-list">
        <div class="notif-item warning"><span class="notif-icon">📅</span><div class="notif-content"><p>Entrega: Análisis de Datos COVID</p><div class="time">5 de Marzo — En 2 días</div></div></div>
        <div class="notif-item danger"><span class="notif-icon">🔴</span><div class="notif-content"><p>Fecha límite: App de Recetas</p><div class="time">10 de Marzo</div></div></div>
        <div class="notif-item info"><span class="notif-icon">📝</span><div class="notif-content"><p>Revisión de progreso: Sistema de Inventarios</p><div class="time">15 de Marzo</div></div></div>
        <div class="notif-item success"><span class="notif-icon">🎯</span><div class="notif-content"><p>Entrega final: Red Social Académica</p><div class="time">20 de Marzo</div></div></div>
      </div></div>
    </div>`;
}

// ===== MESSAGES =====
function renderMessages() {
  const pc = $('#page-content');
  pc.innerHTML = `<div class="card"><div class="card-header"><h3>Bandeja de Mensajes</h3></div>
    <div class="card-body" style="padding:0">
      <div class="message-list">${MESSAGES.map(m => `
        <div class="message-item ${m.unread ? 'unread' : ''}" onclick="showToast('Abriendo conversación con ${m.from}', 'info')">
          <div class="avatar">${m.initials}</div>
          <div class="msg-info"><h4>${m.from} ${m.unread ? '<span class="status-badge blue" style="font-size:0.6rem;margin-left:6px">Nuevo</span>' : ''}</h4><p>${m.preview}</p></div>
          <span class="msg-time">${m.time}</span>
        </div>`).join('')}
      </div>
    </div></div>`;
}

// ===== NOTIFICATIONS =====
function renderNotifications() {
  const pc = $('#page-content');
  const allNotifs = [...NOTIFICATIONS, 
    { type: 'info', icon: '📢', text: 'Nueva actividad publicada en "Desarrollo Móvil"', time: 'Hace 1 día' },
    { type: 'success', icon: '🎉', text: 'Has completado el 75% de tu progreso general', time: 'Hace 2 días' },
  ];
  pc.innerHTML = `<div class="card"><div class="card-header"><h3>Todas las Notificaciones</h3><button class="btn btn-secondary btn-sm" onclick="showToast('Notificaciones marcadas como leídas')">Marcar todas como leídas</button></div>
    <div class="card-body"><div class="notif-list">${allNotifs.map(n => notifCard(n)).join('')}</div></div></div>`;
}

// ===== PROFILE =====
function renderProfile() {
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="profile-header animate-fade">
      <div class="profile-avatar">${currentUser.initials}</div>
      <div class="profile-info">
        <h2>${currentUser.name}</h2>
        <p class="email">${currentUser.email}</p>
        <span class="role-badge">${currentUser.role === 'student' ? '🎓 Estudiante' : '👩‍🏫 Docente'}</span>
      </div>
    </div>
    <div class="section-grid">
      <div class="card"><div class="card-header"><h3>📊 Estadísticas</h3></div><div class="card-body">
        <div class="info-row"><span class="label">Proyectos Activos</span><span class="value">${currentUser.role==='student'?4:3}</span></div>
        <div class="info-row"><span class="label">Entregas Realizadas</span><span class="value">${currentUser.role==='student'?12:52}</span></div>
        <div class="info-row"><span class="label">Promedio General</span><span class="value">88.5</span></div>
        <div class="info-row"><span class="label">Miembro desde</span><span class="value">Agosto 2024</span></div>
      </div></div>
      <div class="card"><div class="card-header"><h3>🏆 Logros</h3></div><div class="card-body">
        <div class="notif-list">
          <div class="notif-item success"><span class="notif-icon">🌟</span><div class="notif-content"><p>5 entregas consecutivas a tiempo</p></div></div>
          <div class="notif-item info"><span class="notif-icon">📈</span><div class="notif-content"><p>Progreso mayor al 80%</p></div></div>
          <div class="notif-item warning"><span class="notif-icon">🔥</span><div class="notif-content"><p>Racha de 10 días activo</p></div></div>
        </div>
      </div></div>
    </div>`;
}

// ===== SETTINGS =====
function renderSettings() {
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="card"><div class="card-body">
      <div class="settings-group"><h3>🔔 Notificaciones</h3>
        <div class="setting-row"><div class="label-group"><h4>Notificaciones por email</h4><p>Recibe alertas de entregas y calificaciones</p></div><div class="toggle active" onclick="this.classList.toggle('active')"></div></div>
        <div class="setting-row"><div class="label-group"><h4>Recordatorios de fechas límite</h4><p>Alertas 24h y 1h antes de cada entrega</p></div><div class="toggle active" onclick="this.classList.toggle('active')"></div></div>
        <div class="setting-row"><div class="label-group"><h4>Mensajes nuevos</h4><p>Notificación al recibir un mensaje</p></div><div class="toggle active" onclick="this.classList.toggle('active')"></div></div>
      </div>
      <div class="settings-group"><h3>🎨 Apariencia</h3>
        <div class="setting-row"><div class="label-group"><h4>Modo oscuro</h4><p>Activado por defecto</p></div><div class="toggle active" onclick="this.classList.toggle('active')"></div></div>
        <div class="setting-row"><div class="label-group"><h4>Animaciones</h4><p>Transiciones y micro-animaciones</p></div><div class="toggle active" onclick="this.classList.toggle('active')"></div></div>
      </div>
      <div class="settings-group"><h3>🔒 Privacidad</h3>
        <div class="setting-row"><div class="label-group"><h4>Perfil visible para otros estudiantes</h4><p>Permite que otros vean tu progreso</p></div><div class="toggle" onclick="this.classList.toggle('active')"></div></div>
      </div>
    </div></div>`;
}

// ===== HELP =====
function renderHelp() {
  const pc = $('#page-content');
  pc.innerHTML = `
    <div class="help-grid">
      <div class="help-card" onclick="showToast('Abriendo guía de inicio rápido','info')"><div class="icon">🚀</div><h4>Guía de Inicio</h4><p>Aprende a usar la plataforma en 5 minutos</p></div>
      <div class="help-card" onclick="showToast('Cargando preguntas frecuentes','info')"><div class="icon">❓</div><h4>Preguntas Frecuentes</h4><p>Respuestas a las dudas más comunes</p></div>
      <div class="help-card" onclick="showToast('Abriendo formulario de contacto','info')"><div class="icon">📧</div><h4>Contactar Soporte</h4><p>Envía un ticket de ayuda</p></div>
      <div class="help-card" onclick="showToast('Descargando manual','info')"><div class="icon">📖</div><h4>Manual de Usuario</h4><p>Documentación completa del sistema</p></div>
      <div class="help-card" onclick="showToast('Cargando videotutoriales','info')"><div class="icon">🎬</div><h4>Videotutoriales</h4><p>Aprende con videos paso a paso</p></div>
      <div class="help-card" onclick="showToast('Mostrando novedades','info')"><div class="icon">🆕</div><h4>Novedades</h4><p>Últimas actualizaciones de la plataforma</p></div>
    </div>`;
}

// ===== LOGOUT =====
function logout() {
  currentUser = null;
  currentView = 'dashboard';
  $('.app-layout').classList.remove('active');
  $('.login-page').style.display = 'flex';
  $('#login-form').reset();
  showToast('Sesión cerrada correctamente', 'info');
}

// ===== MOBILE MENU =====
function toggleMenu() {
  $('.sidebar').classList.toggle('open');
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initLogin();
  // Close sidebar on mobile when clicking outside
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && !e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')) {
      $('.sidebar').classList.remove('open');
    }
  });
});
