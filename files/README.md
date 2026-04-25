# TaskFlow — Task Management Application

A fully client-side task management web app with authentication, role-based access, CRUD operations, real-time UI updates, and an AI assistant powered by the Anthropic API.

---

## Project Structure

```
taskflow/
├── index.html          ← Single-page app shell & all HTML templates
├── css/
│   └── styles.css      ← Dark-theme design system, layout, components
└── js/
    ├── state.js        ← Central application state (users, tasks, UI flags)
    ├── auth.js         ← Login, register, logout, role helpers
    ├── tasks.js        ← CRUD: create, read, update, delete, toggle
    ├── ui.js           ← All DOM rendering: dashboard, task list, profile, toasts
    ├── ai.js           ← Anthropic API integration (AI assistant)
    └── app.js          ← Bootstrap: keyboard shortcuts, DOMContentLoaded init
```

---

## Features

### Authentication & Authorisation
- Email + password login / registration
- Three roles:
  - **Admin** — sees and manages all tasks
  - **Member** — sees and manages only their own tasks
  - **Viewer** — sees only their own tasks
- Demo quick-login chips for instant testing

### Task CRUD
| Action | How |
|--------|-----|
| Create | Click **New Task** or press `Ctrl+N` |
| Read   | Dashboard (recent 5) or All Tasks (filtered/sorted) |
| Update | Click the ✏️ icon on any task card |
| Delete | Click the 🗑️ icon (confirmation required) |
| Toggle | Click the circle checkbox to mark done / reopen |

### Filtering & Sorting
- Status tabs: All / To-do / In Progress / Done
- Priority dropdown: High / Medium / Low
- Category dropdown: Work / Personal / Design / Dev / Marketing
- Live search (title + description)
- Sort by creation date or due date or priority

### AI Assistant (Anthropic API)
- Embedded in the Dashboard
- Receives the user's full task list as context
- Ask anything: priorities, summaries, overdue analysis, suggestions
- Powered by `claude-sonnet-4-20250514`

### Real-time UX
- Flash animation after every save/create to simulate a "push" update
- Toast notifications for all actions
- Badge counter on the sidebar shows pending (non-done) task count

### Responsive Design
- Desktop: sidebar navigation + multi-column grid
- Mobile (≤768 px): icon-only bottom nav, 2-column stats

---

## Getting Started

### Option A — Open directly in a browser
Just double-click `index.html`. No build step required.

> **Note:** The Anthropic API call requires the proxy to be available (works inside Claude.ai artifacts). For local use see Option B.

### Option B — Run a local server (recommended)
```bash
# Python 3
python3 -m http.server 3000

# Node.js (npx)
npx serve .

# Then open http://localhost:3000
```

### Demo Credentials
| Name | Email | Password | Role |
|------|-------|----------|------|
| Alex | alex@demo.com | demo123 | Admin |
| Sara | sara@demo.com | demo123 | Member |
| Jay  | jay@demo.com  | demo123 | Viewer |

---

## Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + N` | New task |
| `Ctrl/Cmd + K` | Focus search |
| `Esc`          | Close modal |

---

## Extending the App

### Add persistence (localStorage)
In `state.js`, after any mutation call:
```js
localStorage.setItem('taskflow_tasks', JSON.stringify(state.tasks));
```
And on load:
```js
const saved = localStorage.getItem('taskflow_tasks');
if (saved) state.tasks = JSON.parse(saved);
```

### Add a real backend
Replace the in-memory `state.tasks` array with `fetch()` calls to a REST API:
```js
// GET all tasks
const res = await fetch('/api/tasks', { headers: authHeaders() });
state.tasks = await res.json();
```

### Add WebSocket real-time updates
```js
const ws = new WebSocket('wss://your-api/ws');
ws.onmessage = ({ data }) => {
  const event = JSON.parse(data);
  if (event.type === 'task_updated') {
    const idx = state.tasks.findIndex(t => t.id === event.task.id);
    state.tasks[idx] = event.task;
    refreshCurrentPage();
  }
};
```

---

## Tech Stack
- **Vanilla HTML / CSS / JS** — zero dependencies, zero build step
- **DM Sans + DM Mono** — Google Fonts
- **Anthropic API** (`/v1/messages`) — AI assistant
- **CSS custom properties** — full dark-mode design system
