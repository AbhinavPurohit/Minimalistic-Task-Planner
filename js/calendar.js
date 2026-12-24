/*
 * AI Assistance: ChatGPT was used to assist with parts of the
 * calendar functionality, including date handling, calendar
 * navigation, and task display logic.
 * The resulting code was reviewed and adapted for this project.
 */
// monthly calendar page — reads the same localStorage tasks as index.html
const byId = id => document.getElementById(id);
let tasks = normalizeTasks(loadTasks());
let displayedMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedDate = localDateString(new Date());

// ngl i probably could've shared these date/escape helpers with app.js, keeping it simple for now
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  ));
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function localDateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDate(value) {
  if (!isValidDate(value)) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
}

function tasksForDate(date) {
  return tasks.filter(task => task.dueDate === date);
}

// clicking a task bounces back to index.html with ?edit= so it opens right up
function taskLink(task) {
  const href = `index.html?edit=${encodeURIComponent(task.id)}#tasks`;
  const done = task.status === 'Done' ? ' task-done' : '';
  return `<li class="list-group-item d-flex justify-content-between align-items-center gap-2${done}">
    <a class="calendar-task-link" href="${href}">${escapeHtml(task.title)}</a>
    <span class="small">${escapeHtml(task.category)} · ${escapeHtml(task.priority)} · ${escapeHtml(task.status)}</span>
  </li>`;
}

function render() {
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();
  byId('calendar-month-label').textContent = displayedMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let cells = weekdays.map(day => `<div class="calendar-weekday" role="columnheader">${day}</div>`).join('');

  // blank spacer cells so the 1st lands on the right weekday
  const offset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let blank = 0; blank < offset; blank++) {
    cells += '<div class="calendar-day calendar-blank" role="gridcell"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = localDateString(new Date(year, month, day));
    const isToday = date === localDateString(new Date());
    const hasTasks = tasksForDate(date).length > 0;
    // little blue dot if anything is due that day
    cells += `<button type="button" role="gridcell" class="calendar-day${isToday ? ' today' : ''}${date === selectedDate ? ' selected' : ''}" data-date="${date}" aria-label="${escapeHtml(formatDate(date))}${isToday ? ', today' : ''}${hasTasks ? ', tasks scheduled' : ''}"${isToday ? ' aria-current="date"' : ''} aria-pressed="${date === selectedDate}">${day}${hasTasks ? '<span class="calendar-dot" aria-hidden="true"></span>' : ''}</button>`;
  }

  byId('calendar-grid').innerHTML = cells;
  byId('selected-date-label').textContent = formatDate(selectedDate);
  const selectedTasks = tasksForDate(selectedDate);
  byId('selected-date-tasks').innerHTML = selectedTasks.map(taskLink).join('');
  byId('selected-date-empty').classList.toggle('d-none', selectedTasks.length > 0);
}

function applyTheme() {
  const dark = loadTheme();
  document.body.classList.toggle('theme-dark', dark);
  byId('theme-toggle').textContent = dark ? 'Light mode' : 'Dark mode';
}

// clamp the day so going from Jan 31 -> Feb doesn't accidentally yeet into March
function changeMonth(offset) {
  const selectedDay = Number(selectedDate.slice(-2));
  displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + offset, 1);
  const lastDay = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 0).getDate();
  selectedDate = localDateString(new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), Math.min(selectedDay, lastDay)));
  render();
}

byId('calendar-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-date]');
  if (!button) return;
  selectedDate = button.dataset.date;
  render();
});

byId('previous-month').addEventListener('click', () => {
  changeMonth(-1);
});

byId('next-month').addEventListener('click', () => {
  changeMonth(1);
});

byId('current-month').addEventListener('click', () => {
  const today = new Date();
  displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  selectedDate = localDateString(today);
  render();
});

byId('theme-toggle').addEventListener('click', () => {
  saveTheme(!document.body.classList.contains('theme-dark'));
  applyTheme();
});

// keep in sync if tasks change in another open tab
window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) {
    tasks = normalizeTasks(loadTasks());
    render();
  }
});

applyTheme();
render();
