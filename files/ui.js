/**
 * ui.js — All DOM rendering and navigation
 */

/* ===== NAVIGATION ===== */

function navigateTo(page) {
  ['dashboard', 'tasks', 'profile'].forEach(p => {
    document.getElementById('page-' + p).style.display = p === page ? 'block' : 'none';
    const n = document.getElementById('nav-' + p);
    if (n) n.classList.toggle('active', p === page);
  });

  const titles = { dashboard: 'Dashboard', tasks: 'All Tasks', profile: 'Profile' };
  document.getElementById('page-title').textContent = titles[page];

  if (page === 'dashboard') renderDashboard();
  if (page === 'tasks')     renderTasks();
  if (page === 'profile')   renderProfile();
}

/* ===== DASHBOARD ===== */

function renderDashboard() {
  const tasks  = myTasks();
  const done   = tasks.filter(t => t.status === 'done');
  const inprog = tasks.filter(t => t.status === 'inprogress');
  const high   = tasks.filter(t => t.priority === 'high' && t.status !== 'done');
  const pct    = tasks.length ? Math.round(done.length / tasks.length * 100) : 0;

  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Tasks</div>
      <div class="stat-value">${tasks.length}</div>
      <div class="stat-sub">${pct}% complete</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">In Progress</div>
      <div class="stat-value" style="color:var(--accent)">${inprog.length}</div>
      <div class="stat-sub">Active now</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Completed</div>
      <div class="stat-value" style="color:var(--success)">${done.length}</div>
      <div class="stat-sub">This month</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">High Priority</div>
      <div class="stat-value" style="color:var(--danger)">${high.length}</div>
      <div class="stat-sub">Need attention</div>
    </div>
  `;

  const recent = tasks
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  document.getElementById('recent-tasks').innerHTML = recent.length
    ? renderTaskCards(recent)
    : emptyState('🎉', 'No tasks yet', 'Create your first task to get started');

  updateBadge();
}

/* ===== TASK LIST ===== */

function renderTasks() {
  const search = document.getElementById('search-input').value.toLowerCase();
  const pf     = document.getElementById('priority-filter').value;
  const cf     = document.getElementById('category-filter').value;

  let tasks = myTasks().filter(t => {
    if (state.filter !== 'all' && t.status !== state.filter) return false;
    if (pf && t.priority !== pf)  return false;
    if (cf && t.category !== cf)  return false;
    if (search && !t.title.toLowerCase().includes(search) &&
                  !t.desc.toLowerCase().includes(search))   return false;
    return true;
  });

  if (state.sortBy === 'dueDate')  tasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  if (state.sortBy === 'priority') {
    const p = { high: 0, medium: 1, low: 2 };
    tasks.sort((a, b) => p[a.priority] - p[b.priority]);
  }

  document.getElementById('tasks-count').textContent =
    `${tasks.length} task${tasks.length !== 1 ? 's' : ''}`;

  document.getElementById('task-list').innerHTML = tasks.length
    ? renderTaskCards(tasks)
    : emptyState('✅', 'No tasks found', 'Try a different filter or create a new task');

  updateBadge();
}

/* ===== CARD TEMPLATE ===== */

function renderTaskCards(tasks) {
  return tasks.map(t => `
    <div class="task-card ${t.status === 'done' ? 'done' : ''}" id="card-${t.id}">
      <div class="task-check ${t.status === 'done' ? 'checked' : ''}" onclick="toggleDone('${t.id}', event)">
        <svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
      </div>
      <div class="task-body">
        <div class="task-title">${esc(t.title)}</div>
        ${t.desc ? `<div class="task-desc">${esc(t.desc)}</div>` : ''}
        <div class="task-meta">
          <span class="tag tag-${t.priority}">${capitalize(t.priority)}</span>
          <span class="tag tag-category">${esc(t.category)}</span>
          <span class="tag-status tag-${t.status}">${statusLabel(t.status)}</span>
          ${t.dueDate ? `
            <span class="task-date">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/>
              </svg>
              ${formatDate(t.dueDate)}
            </span>` : ''}
        </div>
      </div>
      <div class="task-actions" onclick="event.stopPropagation()">
        <button class="icon-btn" title="Edit" onclick="openModal('${t.id}')">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </button>
        <button class="icon-btn" title="Delete" onclick="deleteTask('${t.id}')">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
          </svg>
        </button>
      </div>
    </div>
  `).join('');
}

/* ===== PROFILE ===== */

function renderProfile() {
  const u     = state.currentUser;
  const tasks = myTasks();
  const done  = tasks.filter(t => t.status === 'done').length;

  document.getElementById('prof-avatar').textContent      = u.name.charAt(0);
  document.getElementById('prof-avatar').style.background = u.color + '33';
  document.getElementById('prof-avatar').style.color      = u.color;
  document.getElementById('prof-name').textContent        = u.name;
  document.getElementById('prof-email').textContent       = u.email;
  document.getElementById('prof-role-tag').textContent    = capitalize(u.role);
  document.getElementById('prof-total').textContent       = tasks.length;
  document.getElementById('prof-done').textContent        = done;
  document.getElementById('prof-open').textContent        = tasks.length - done;
  document.getElementById('edit-name').value              = u.name;
  document.getElementById('edit-email').value             = u.email;
}

function saveProfile() {
  const u = state.currentUser;
  u.name  = document.getElementById('edit-name').value.trim()  || u.name;
  u.email = document.getElementById('edit-email').value.trim() || u.email;
  const p = document.getElementById('edit-pass').value;
  if (p) u.password = p;
  updateSidebar();
  renderProfile();
  toast('Profile saved', 'success');
}

/* ===== SIDEBAR ===== */

function updateSidebar() {
  const u = state.currentUser;
  if (!u) return;
  document.getElementById('sidebar-avatar').textContent      = u.name.charAt(0);
  document.getElementById('sidebar-avatar').style.background = u.color + '33';
  document.getElementById('sidebar-avatar').style.color      = u.color;
  document.getElementById('sidebar-name').textContent        = u.name;
  document.getElementById('sidebar-role').textContent        = capitalize(u.role);
}

function updateBadge() {
  const n = myTasks().filter(t => t.status !== 'done').length;
  document.getElementById('pending-badge').textContent = n;
}

/* ===== TOAST ===== */

function toast(msg, type = 'success') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  const icon  = type === 'success' ? '✓' : '✕';
  const color = type === 'success' ? 'var(--success)' : 'var(--danger)';
  t.innerHTML = `<span style="color:${color}">${icon}</span>${msg}`;
  document.getElementById('toast-container').appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

/* ===== UTILITIES ===== */

/** Safely escape HTML to prevent XSS */
function esc(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function statusLabel(s) {
  return s === 'inprogress' ? 'In Progress' : capitalize(s);
}

function formatDate(d) {
  if (!d) return '';
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function emptyState(icon, title, sub) {
  return `<div class="empty-state">
    <div class="empty-icon">${icon}</div>
    <div class="empty-title">${title}</div>
    <div class="empty-sub">${sub}</div>
  </div>`;
}
