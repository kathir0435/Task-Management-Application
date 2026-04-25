/**
 * auth.js — Authentication & authorisation helpers
 *
 * Roles
 *   admin  → sees & manages ALL tasks
 *   member → sees & manages only their own tasks
 *   viewer → sees only their own tasks (read-only; delete/edit still allowed here for demo)
 */

/** Switch between Login and Register tabs */
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) =>
    t.classList.toggle('active', i === (tab === 'login' ? 0 : 1))
  );
  document.getElementById('login-form').style.display    = tab === 'login'    ? 'block' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
}

/** Pre-fill credentials and log in for demo chips */
function quickLogin(email, password) {
  document.getElementById('login-email').value = email;
  document.getElementById('login-pass').value  = password;
  handleLogin();
}

/** Validate credentials and start a session */
function handleLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass   = document.getElementById('login-pass').value;
  const user   = state.users.find(u => u.email === email && u.password === pass);

  if (!user) { toast('Invalid email or password', 'error'); return; }
  loginUser(user);
}

/** Create a new account and auto-login */
function handleRegister() {
  const name  = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-pass').value;
  const role  = document.getElementById('reg-role').value;

  if (!name || !email || !pass) { toast('Please fill all fields', 'error'); return; }
  if (state.users.find(u => u.email === email)) { toast('Email already registered', 'error'); return; }

  const colors = ['#7c6ff7', '#3ecf8e', '#f59e0b', '#ef4444', '#06b6d4'];
  const user = {
    id:       'u' + Date.now(),
    name, email, password: pass, role,
    color: colors[Math.floor(Math.random() * colors.length)],
  };

  state.users.push(user);
  loginUser(user);
}

/** Activate a user session and show the app */
function loginUser(user) {
  state.currentUser = user;
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display         = 'flex';
  updateSidebar();
  navigateTo('dashboard');
  toast('Welcome back, ' + user.name + '!', 'success');
}

/** End the session and return to the auth screen */
function logout() {
  state.currentUser = null;
  document.getElementById('app').style.display         = 'none';
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('ai-response').style.display = 'none';
}

/**
 * Returns the task list the current user is allowed to see.
 *   admin  → all tasks
 *   others → only their own
 */
function myTasks() {
  const u = state.currentUser;
  if (!u) return [];
  return u.role === 'admin'
    ? state.tasks
    : state.tasks.filter(t => t.userId === u.id);
}
