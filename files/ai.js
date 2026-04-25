/**
 * ai.js — AI Assistant powered by the Anthropic API
 *
 * Sends the user's current task list as context so Claude
 * can answer questions like:
 *   "What should I tackle first?"
 *   "Summarise my overdue tasks"
 *   "How many tasks are high priority?"
 */

/** Toggle the AI panel open / closed */
function toggleAI() {
  state.aiOpen = !state.aiOpen;
  document.getElementById('ai-body').style.display      = state.aiOpen ? 'block' : 'none';
  document.getElementById('ai-chevron').style.transform = state.aiOpen ? 'rotate(180deg)' : 'rotate(0)';
}

/** Send a question to Claude with the user's task list as context */
async function askAI() {
  const input = document.getElementById('ai-input');
  const q     = input.value.trim();
  if (!q) return;

  const btn  = document.getElementById('ai-btn');
  const resp = document.getElementById('ai-response');

  btn.disabled    = true;
  btn.textContent = 'Thinking…';
  resp.style.display = 'block';
  resp.textContent   = '…';

  // Build a compact task summary for the system prompt
  const tasks   = myTasks();
  const today   = new Date().toISOString().slice(0, 10);
  const summary = tasks.map(t =>
    `- [${t.status}] ${t.title} | priority:${t.priority} | category:${t.category} | due:${t.dueDate || 'none'}`
  ).join('\n');

  const systemPrompt = [
    `You are a helpful task management assistant. Today is ${today}.`,
    `The user has ${tasks.length} task(s):`,
    summary,
    '',
    'Guidelines:',
    '- Be concise and actionable (max 200 words).',
    '- Use short bullet points where helpful.',
    '- Flag genuinely overdue items (due date < today, not done).',
    '- Be friendly and encouraging.',
  ].join('\n');

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model:      'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system:     systemPrompt,
        messages:   [{ role: 'user', content: q }],
      }),
    });

    const data = await response.json();
    resp.textContent = data.content?.[0]?.text ?? 'No response received.';
  } catch (err) {
    resp.textContent = 'Could not reach the AI. Please check your connection and try again.';
    console.error('AI error:', err);
  }

  btn.disabled    = false;
  btn.textContent = 'Ask';
}
