/**
 * state.js — Central application state
 *
 * All modules read/write from this single object.
 * In a real app this would be backed by a database via REST/WebSocket.
 */

const state = {
  /* ---- Seed users ---- */
  users: [
    { id: 'u1', name: 'Alex',  email: 'alex@demo.com', password: 'demo123', role: 'admin',  color: '#7c6ff7' },
    { id: 'u2', name: 'Sara',  email: 'sara@demo.com', password: 'demo123', role: 'member', color: '#3ecf8e' },
    { id: 'u3', name: 'Jay',   email: 'jay@demo.com',  password: 'demo123', role: 'viewer', color: '#f59e0b' },
  ],

  /* ---- Seed tasks ---- */
  tasks: [
    { id:'t1', title:'Design new landing page',       desc:'Redesign the homepage with updated brand guidelines', status:'inprogress', priority:'high',   category:'Design',    dueDate:'2025-06-15', createdAt:'2025-05-01', userId:'u1' },
    { id:'t2', title:'Fix authentication bug',        desc:'JWT tokens expiring too early in production',         status:'todo',       priority:'high',   category:'Dev',       dueDate:'2025-06-10', createdAt:'2025-05-02', userId:'u1' },
    { id:'t3', title:'Write Q2 report',               desc:'Summarize performance metrics and KPIs',              status:'done',       priority:'medium', category:'Work',      dueDate:'2025-05-30', createdAt:'2025-05-03', userId:'u2' },
    { id:'t4', title:'Update npm dependencies',       desc:'Audit and update all outdated packages',              status:'todo',       priority:'low',    category:'Dev',       dueDate:'2025-06-20', createdAt:'2025-05-04', userId:'u1' },
    { id:'t5', title:'Plan team offsite',             desc:'Book venue, arrange catering and activities',         status:'inprogress', priority:'medium', category:'Work',      dueDate:'2025-07-01', createdAt:'2025-05-05', userId:'u2' },
    { id:'t6', title:'Social media content calendar', desc:'Plan posts for July and August',                      status:'todo',       priority:'medium', category:'Marketing', dueDate:'2025-06-25', createdAt:'2025-05-06', userId:'u3' },
    { id:'t7', title:'Gym 3x per week',               desc:'Morning sessions Mon, Wed, Fri',                      status:'inprogress', priority:'low',    category:'Personal',  dueDate:'2025-12-31', createdAt:'2025-05-07', userId:'u2' },
    { id:'t8', title:'API documentation',             desc:'Document all REST endpoints with examples',           status:'done',       priority:'medium', category:'Dev',       dueDate:'2025-05-20', createdAt:'2025-05-08', userId:'u1' },
  ],

  /* ---- Session ---- */
  currentUser: null,

  /* ---- UI state ---- */
  filter:  'all',      // 'all' | 'todo' | 'inprogress' | 'done'
  sortBy:  'createdAt', // 'createdAt' | 'dueDate' | 'priority'
  aiOpen:  false,
};
