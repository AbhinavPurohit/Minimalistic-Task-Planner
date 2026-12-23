const savedTasks = loadTasks();
let tasks = savedTasks.filter(task => task && typeof task === 'object' && !Array.isArray(task)).map((task, index) => ({
  id: typeof task.id === 'string' && task.id ? task.id : `saved-${index}`,
  title: typeof task.title === 'string' ? task.title : '',
  description: typeof task.description === 'string' ? task.description : '',
  dueDate: typeof task.dueDate === 'string' && isValidDate(task.dueDate) ? task.dueDate : '',
  category: ['Personal', 'College', 'Work', 'Other'].includes(task.category) ? task.category : 'Other',
  priority: ['Low', 'Medium', 'High'].includes(task.priority) ? task.priority : 'Medium',
  status: ['To Do', 'In Progress', 'Done'].includes(task.status) ? task.status : 'To Do',
  createdAt: Number.isFinite(Number(task.createdAt)) ? Number(task.createdAt) : Date.now()
})).filter(task => task.title.trim());
let editingId = null;
let displayedMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedDate = localDateString(new Date());
const form = document.querySelector('#task-form');
const byId = (id) => document.getElementById(id);
let isSaving = false;

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function dateLabel(value) {
  if (!isValidDate(value)) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
}

function isOverdue(task) {
  if (!task.dueDate || task.status === 'Done' || !isValidDate(task.dueDate)) return false;
  return task.dueDate < localDateString(new Date());
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function persistTasks() {
  if (saveTasks(tasks)) return true;
  alert('Your change could not be saved in this browser. Check that storage is available and has free space, then try again.');
  return false;
}

function render() {
  const search = byId('search').value.trim().toLowerCase();
  const category = byId('filter-category').value;
  const sortBy = byId('sort').value;
  const visible = tasks.filter(task => (!search || task.title.toLowerCase().includes(search)) && (!category || task.category === category));
  const priorityRank = { High: 3, Medium: 2, Low: 1 };
  visible.sort((a, b) => sortBy === 'due' ? String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')) : sortBy === 'priority' ? priorityRank[b.priority] - priorityRank[a.priority] : b.createdAt - a.createdAt);
  byId('task-list').innerHTML = visible.map(task => `<tr>
    <td><strong>${esc(task.title)}</strong>${task.description ? `<span class="description">${esc(task.description)}</span>` : ''}${isOverdue(task) ? '<span class="badge text-bg-danger mt-1">Overdue</span>' : ''}</td>
    <td>${esc(task.category)}</td><td>${esc(task.priority)}</td><td>${dateLabel(task.dueDate)}</td>
    <td><select class="form-select form-select-sm status-select" data-id="${esc(task.id)}" aria-label="Status for ${esc(task.title)}">${['To Do', 'In Progress', 'Done'].map(s => `<option${task.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select></td>
    <td class="text-nowrap"><button class="btn btn-sm btn-outline-primary edit-button" data-id="${esc(task.id)}">Edit</button> <button class="btn btn-sm btn-outline-success complete-button" data-id="${esc(task.id)}" ${task.status === 'Done' ? 'disabled' : ''}>Complete</button> <button class="btn btn-sm btn-outline-danger delete-button" data-id="${esc(task.id)}">Delete</button></td>
  </tr>`).join('');
  byId('empty-message').textContent = tasks.length === 0 ? 'No tasks yet.' : 'No tasks match your search or filters.';
  byId('empty-message').classList.toggle('d-none', visible.length > 0);
  byId('total-count').textContent = tasks.length;
  byId('pending-count').textContent = tasks.filter(t => t.status !== 'Done').length;
  byId('completed-count').textContent = tasks.filter(t => t.status === 'Done').length;
  renderDatePanel();
  renderCalendar();
}

function tasksForDate(date) {
  return tasks.filter(task => task.dueDate === date);
}

function renderDatePanel() {
  const datedTasks = tasks.filter(task => isValidDate(task.dueDate)).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const groups = new Map();
  datedTasks.forEach(task => {
    if (!groups.has(task.dueDate)) groups.set(task.dueDate, []);
    groups.get(task.dueDate).push(task);
  });
  byId('date-task-panel').innerHTML = [...groups.entries()].map(([date, dateTasks]) => `<section class="date-group">
    <h3 class="h6 mb-2">${dateLabel(date)}</h3>
    ${dateTasks.map(task => `<button type="button" class="date-task text-start" data-id="${esc(task.id)}" aria-label="Edit ${esc(task.title)}">
      <strong>${esc(task.title)}</strong><span>${esc(task.category)} · ${esc(task.priority)} Priority · <span class="status-dot status-${task.status === 'Done' ? 'done' : task.status === 'In Progress' ? 'progress' : 'todo'}"></span>${esc(task.status)}</span>
    </button>`).join('')}
  </section>`).join('');
  byId('date-panel-empty').classList.toggle('d-none', datedTasks.length > 0);
}

function renderCalendar() {
  const year = displayedMonth.getFullYear();
  const month = displayedMonth.getMonth();
  byId('calendar-month-label').textContent = displayedMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let cells = weekdays.map(day => `<div class="calendar-weekday" role="columnheader">${day}</div>`).join('');
  const offset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let blank = 0; blank < offset; blank++) cells += '<div class="calendar-day calendar-blank" role="gridcell"></div>';
  for (let day = 1; day <= daysInMonth; day++) {
    const date = localDateString(new Date(year, month, day));
    const hasTasks = tasksForDate(date).length > 0;
    cells += `<button type="button" role="gridcell" class="calendar-day${date === selectedDate ? ' selected' : ''}" data-date="${date}" aria-label="${esc(dateLabel(date))}${hasTasks ? ', tasks scheduled' : ''}" aria-pressed="${date === selectedDate}">${day}${hasTasks ? '<span class="calendar-dot" aria-hidden="true"></span>' : ''}</button>`;
  }
  byId('calendar-grid').innerHTML = cells;
  byId('selected-date-label').textContent = dateLabel(selectedDate);
  const selectedTasks = tasksForDate(selectedDate);
  byId('selected-date-tasks').innerHTML = selectedTasks.map(task => `<li class="list-group-item d-flex justify-content-between align-items-center gap-2${task.status === 'Done' ? ' task-done' : ''}"><button type="button" class="calendar-task-link" data-id="${esc(task.id)}">${esc(task.title)}</button><span class="small">${esc(task.category)} · ${esc(task.priority)} · ${esc(task.status)}</span></li>`).join('');
  byId('selected-date-empty').classList.toggle('d-none', selectedTasks.length > 0);
}

function resetForm() {
  form.reset(); editingId = null;
  byId('form-heading').textContent = 'Add Task';
  byId('submit-button').textContent = 'Add Task';
  byId('cancel-edit').classList.add('d-none');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (isSaving) return;
  isSaving = true;
  byId('submit-button').disabled = true;
  const existing = tasks.find(t => t.id === editingId);
  const title = byId('title').value.trim();
  const dueDate = byId('due-date').value;
  const category = byId('category').value;
  const priority = byId('priority').value;
  const status = byId('status').value;
  const validCategories = ['Personal', 'College', 'Work', 'Other'];
  const validPriorities = ['Low', 'Medium', 'High'];
  const validStatuses = ['To Do', 'In Progress', 'Done'];
  if (!title || (dueDate && !isValidDate(dueDate)) || !validCategories.includes(category) || !validPriorities.includes(priority) || !validStatuses.includes(status)) {
    form.reportValidity();
    isSaving = false;
    byId('submit-button').disabled = false;
    if (dueDate && !isValidDate(dueDate)) alert('Please enter a valid due date.');
    else if (!title) byId('title').focus();
    return;
  }
  const task = { id: editingId || `${Date.now()}-${Math.random().toString(16).slice(2)}`, title: byId('title').value.trim(), description: byId('description').value.trim(), dueDate: byId('due-date').value, category: byId('category').value, priority: byId('priority').value, status: byId('status').value, createdAt: existing?.createdAt || Date.now() };
  const previousTasks = tasks;
  if (existing) tasks = tasks.map(t => t.id === editingId ? task : t); else tasks = [...tasks, task];
  if (persistTasks()) { resetForm(); render(); } else tasks = previousTasks;
  isSaving = false;
  byId('submit-button').disabled = false;
});

byId('cancel-edit').addEventListener('click', resetForm);
['search', 'filter-category', 'sort'].forEach(id => byId(id).addEventListener(id === 'search' ? 'input' : 'change', render));
byId('task-list').addEventListener('click', (event) => {
  const button = event.target.closest('button'); if (!button) return;
  const task = tasks.find(t => t.id === button.dataset.id); if (!task) return;
  if (button.classList.contains('delete-button')) {
    if (confirm(`Delete "${task.title}"?`)) { const previousTasks = tasks; tasks = tasks.filter(t => t.id !== task.id); if (persistTasks()) render(); else tasks = previousTasks; }
  } else if (button.classList.contains('edit-button')) {
    startEditing(task);
  } else if (button.classList.contains('complete-button')) {
    const previousStatus = task.status; task.status = 'Done'; if (persistTasks()) render(); else task.status = previousStatus;
  }
});

function startEditing(task) {
  editingId = task.id;
  byId('title').value = task.title; byId('description').value = task.description; byId('due-date').value = task.dueDate; byId('category').value = task.category; byId('priority').value = task.priority; byId('status').value = task.status;
  byId('form-heading').textContent = 'Edit Task'; byId('submit-button').textContent = 'Save Changes'; byId('cancel-edit').classList.remove('d-none');
  byId('title').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openTaskFromButton(event) {
  const button = event.target.closest('[data-id]');
  if (!button) return;
  const task = tasks.find(item => item.id === button.dataset.id);
  if (task) startEditing(task);
}

byId('date-task-panel').addEventListener('click', openTaskFromButton);
byId('selected-date-tasks').addEventListener('click', openTaskFromButton);
byId('calendar-grid').addEventListener('click', event => {
  const dayButton = event.target.closest('[data-date]');
  if (!dayButton) return;
  selectedDate = dayButton.dataset.date;
  renderCalendar();
});
byId('previous-month').addEventListener('click', () => {
  displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() - 1, 1);
  selectedDate = localDateString(displayedMonth);
  renderCalendar();
});
byId('next-month').addEventListener('click', () => {
  displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 1);
  selectedDate = localDateString(displayedMonth);
  renderCalendar();
});
byId('current-month').addEventListener('click', () => {
  const today = new Date();
  displayedMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  selectedDate = localDateString(today);
  renderCalendar();
});
byId('task-list').addEventListener('change', (event) => {
  if (!event.target.classList.contains('status-select')) return;
  const task = tasks.find(t => t.id === event.target.dataset.id); if (task) { const previousStatus = task.status; task.status = event.target.value; if (persistTasks()) render(); else { task.status = previousStatus; render(); } }
});

function applyTheme(dark) {
  document.body.classList.toggle('theme-dark', dark);
  byId('theme-toggle').textContent = dark ? 'Light mode' : 'Dark mode';
}
applyTheme(localStorage.getItem('simple-task-planner-theme') === 'dark');
byId('theme-toggle').addEventListener('click', () => {
  const dark = !document.body.classList.contains('theme-dark');
  localStorage.setItem('simple-task-planner-theme', dark ? 'dark' : 'light'); applyTheme(dark);
});
render();
