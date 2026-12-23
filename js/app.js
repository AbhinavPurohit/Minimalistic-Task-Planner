let tasks = loadTasks();
let editingId = null;
const form = document.querySelector('#task-form');
const byId = (id) => document.getElementById(id);

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function dateLabel(value) {
  if (!value) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
}

function isOverdue(task) {
  return Boolean(task.dueDate && task.dueDate < new Date().toISOString().slice(0, 10) && task.status !== 'Done');
}

function render() {
  const search = byId('search').value.trim().toLowerCase();
  const category = byId('filter-category').value;
  const sortBy = byId('sort').value;
  const visible = tasks.filter(task => (!search || task.title.toLowerCase().includes(search)) && (!category || task.category === category));
  const priorityRank = { High: 3, Medium: 2, Low: 1 };
  visible.sort((a, b) => sortBy === 'due' ? (a.dueDate || '9999').localeCompare(b.dueDate || '9999') : sortBy === 'priority' ? priorityRank[b.priority] - priorityRank[a.priority] : b.createdAt - a.createdAt);
  byId('task-list').innerHTML = visible.map(task => `<tr>
    <td><strong>${esc(task.title)}</strong>${task.description ? `<span class="description">${esc(task.description)}</span>` : ''}${isOverdue(task) ? '<span class="badge text-bg-danger mt-1">Overdue</span>' : ''}</td>
    <td>${esc(task.category)}</td><td>${esc(task.priority)}</td><td>${dateLabel(task.dueDate)}</td>
    <td><select class="form-select form-select-sm status-select" data-id="${esc(task.id)}" aria-label="Status for ${esc(task.title)}">${['To Do', 'In Progress', 'Done'].map(s => `<option${task.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select></td>
    <td class="text-nowrap"><button class="btn btn-sm btn-outline-primary edit-button" data-id="${esc(task.id)}">Edit</button> <button class="btn btn-sm btn-outline-success complete-button" data-id="${esc(task.id)}" ${task.status === 'Done' ? 'disabled' : ''}>Complete</button> <button class="btn btn-sm btn-outline-danger delete-button" data-id="${esc(task.id)}">Delete</button></td>
  </tr>`).join('');
  byId('empty-message').classList.toggle('d-none', visible.length > 0);
  byId('total-count').textContent = tasks.length;
  byId('pending-count').textContent = tasks.filter(t => t.status !== 'Done').length;
  byId('completed-count').textContent = tasks.filter(t => t.status === 'Done').length;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const week = new Date(today); week.setDate(week.getDate() + 7);
  const upcoming = tasks.filter(t => t.dueDate && t.status !== 'Done' && new Date(`${t.dueDate}T00:00:00`) >= today && new Date(`${t.dueDate}T00:00:00`) <= week).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  byId('upcoming-list').innerHTML = upcoming.map(t => `<li class="list-group-item">${esc(t.title)} — ${dateLabel(t.dueDate)} (${esc(t.category)})</li>`).join('');
  byId('upcoming-empty').classList.toggle('d-none', upcoming.length > 0);
}

function resetForm() {
  form.reset(); editingId = null;
  byId('form-heading').textContent = 'Add Task';
  byId('submit-button').textContent = 'Add Task';
  byId('cancel-edit').classList.add('d-none');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const existing = tasks.find(t => t.id === editingId);
  const task = { id: editingId || `${Date.now()}-${Math.random().toString(16).slice(2)}`, title: byId('title').value.trim(), description: byId('description').value.trim(), dueDate: byId('due-date').value, category: byId('category').value, priority: byId('priority').value, status: byId('status').value, createdAt: existing?.createdAt || Date.now() };
  if (!task.title) return;
  if (existing) tasks = tasks.map(t => t.id === editingId ? task : t); else tasks.push(task);
  saveTasks(tasks); resetForm(); render();
});

byId('cancel-edit').addEventListener('click', resetForm);
['search', 'filter-category', 'sort'].forEach(id => byId(id).addEventListener(id === 'search' ? 'input' : 'change', render));
byId('task-list').addEventListener('click', (event) => {
  const button = event.target.closest('button'); if (!button) return;
  const task = tasks.find(t => t.id === button.dataset.id); if (!task) return;
  if (button.classList.contains('delete-button')) {
    if (confirm(`Delete "${task.title}"?`)) { tasks = tasks.filter(t => t.id !== task.id); saveTasks(tasks); render(); }
  } else if (button.classList.contains('edit-button')) {
    editingId = task.id; byId('title').value = task.title; byId('description').value = task.description; byId('due-date').value = task.dueDate; byId('category').value = task.category; byId('priority').value = task.priority; byId('status').value = task.status;
    byId('form-heading').textContent = 'Edit Task'; byId('submit-button').textContent = 'Save Changes'; byId('cancel-edit').classList.remove('d-none'); byId('title').focus();
  } else if (button.classList.contains('complete-button')) {
    task.status = 'Done'; saveTasks(tasks); render();
  }
});
byId('task-list').addEventListener('change', (event) => {
  if (!event.target.classList.contains('status-select')) return;
  const task = tasks.find(t => t.id === event.target.dataset.id); if (task) { task.status = event.target.value; saveTasks(tasks); render(); }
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
