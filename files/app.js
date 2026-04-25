/**
 * app.js — Bootstrap / initialisation
 *
 * Runs once the DOM is ready.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Set minimum due-date to today
  const todayStr = new Date().toISOString().slice(0, 10);
  const dueDateInput = document.getElementById('task-due');
  if (dueDateInput) dueDateInput.min = todayStr;

  // Keyboard shortcut: Escape closes the modal
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
  });

  // Keyboard shortcut: Ctrl/Cmd + K focuses search
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      const s = document.getElementById('search-input');
      if (s) s.focus();
    }
  });

  // Keyboard shortcut: Ctrl/Cmd + N opens new task modal
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'n' && state.currentUser) {
      e.preventDefault();
      openModal();
    }
  });

  console.log('TaskFlow initialised — keyboard shortcuts: Esc (close modal), Ctrl+K (search), Ctrl+N (new task)');
});
