/**
 * tasks.js — CRUD operations for tasks
 *
 * Create  → openModal() with no id, then saveTask()
 * Read    → renderTasks() / renderDashboard()
 * Update  → openModal(id), then saveTask()
 * Delete  → deleteTask(id)
 * Toggle  → toggleDone(id, event)
 */

/* ---------- MODAL ---------- */

/** Open the task modal.  Pass a taskId to edit, omit to create. */
function openModal(taskId) {
  document.getElementById('edit-task-id').value = taskId || '';

  if (taskId) {
    const t = state.tasks.find(x => x.id === taskId);
    document.getElementById('modal-title').textContent   = 'Edit Task';
    document.getElementById('task-title').value          = t.title;
    document.getElementById('task-desc').value           = t.desc;
    document.getElementById('task-status').value         = t.status;
    document.getElementById('task-priority').value       = t.priority;
    document.getElementById('task-category').value       = t.category;
    document.getElementById('task-due').value            = t.dueDate;
  } else {
    document.getElementById('modal-title').textContent   = 'New Task';
    document.getElementById('task-title').value          = '';
    document.getElementById('task-desc').value           = '';
    document.getElementById('task-status').value         = 'todo';
    document.getElementById('task-priority').value       = 'medium';
    document.getElementById('task-category').value       = 'Work';
    document.getElementById('task-due').value            = '';
  }

  document.getElementById('task-modal').style.display = 'flex';
  setTimeout(() => document.getElementById('task-title').focus(), 50);
}

function closeModal() {
  document.getElementById('task-modal').style.display = 'none';
}

/* ---------- SAVE (Create / Update) ---------- */

function saveTask() {
  const title = document.getElementById('task-title').value.trim();
  if (!title) { toast('Title is required', 'error'); return; }

  const id = document.getElementById('edit-task-id').value;

  const taskData = {
    title,
    desc:     document.getElementById('task-desc').value.trim(),
    status:   document.getElementById('task-status').value,
    priority: document.getElementById('task-priority').value,
    category: document.getElementById('task-category').value,
    dueDate:  document.getElementById('task-due').value,
  };

  if (id) {
    // ── UPDATE ──
    const idx = state.tasks.findIndex(t => t.id === id);
    state.tasks[idx] = { ...state.tasks[idx], ...taskData };
    toast('Task updated', 'success');
  } else {
    // ── CREATE ──
    state.tasks.unshift({
      id:        't' + Date.now(),
      createdAt: new Date().toISOString().slice(0, 10),
      userId:    state.currentUser.id,
      ...taskData,
    });
    toast('Task created', 'success');
  }

  closeModal();
  refreshCurrentPage();

  // Simulate a real-time "push" flash effect
  setTimeout(() => {
    document.querySelectorAll('.task-card').forEach(c => {
      c.style.transition = 'background .3s';
      c.style.background = 'rgba(124,111,247,.08)';
      setTimeout(() => (c.style.background = ''), 400);
    });
  }, 50);
}

/* ---------- DELETE ---------- */

function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  state.tasks = state.tasks.filter(t => t.id !== id);
  toast('Task deleted', 'success');
  refreshCurrentPage();
}

/* ---------- TOGGLE DONE ---------- */

function toggleDone(id, e) {
  e.stopPropagation();
  const t    = state.tasks.find(x => x.id === id);
  t.status   = t.status === 'done' ? 'todo' : 'done';

  const card = document.getElementById('card-' + id);
  card.classList.toggle('done', t.status === 'done');
  card.querySelector('.task-check').classList.toggle('checked', t.status === 'done');

  updateBadge();
  toast(t.status === 'done' ? 'Task completed! 🎉' : 'Task reopened', 'success');
}

/* ---------- FILTER / SORT ---------- */

function setFilter(f, btn) {
  state.filter = f;
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

function sortTasks(by) {
  state.sortBy = by;
  renderTasks();
}

/* ---------- HELPERS ---------- */

/** Re-render whichever page is currently visible */
function refreshCurrentPage() {
  const active = document.querySelector('.nav-item.active');
  if (active && active.id === 'nav-tasks') renderTasks();
  else renderDashboard();
}
