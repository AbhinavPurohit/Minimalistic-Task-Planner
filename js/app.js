// main dashboard logic — tasks, filters, date sidebar, dark mode
/*
 * AI Assistance: ChatGPT was used to assist with parts of the
 * task management functionality, including implementation
 * approaches, debugging, and code improvements.
 * The resulting code was reviewed and adapted for this project.
 */
const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['To Do', 'In Progress', 'Done'];
const byId = id => document.getElementById(id);
const form = byId('task-form');
let tasks = normalizeTasks(loadTasks());
const categories = DEFAULT_CATEGORIES;
let editingId = null;
let isSaving = false;

// escape user text before stuffing it into innerHTML (not letting <script> cook the page)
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

// build YYYY-MM-DD in local time instead of toISOString() so timezones don't lie to us
function localDateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatDate(value) {
  if (!isValidDate(value)) return '—';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
}

function showSaveError(kind) {
  alert(`Couldn't save your ${kind}. Check that LocalStorage is enabled and not full.`);
}

// rollback local array if saving fails so the UI doesn't gaslight the user
function saveTaskChanges(previousTasks) {
  if (saveTasks(tasks)) return true;
  tasks = previousTasks;
  showSaveError('task changes');
  return false;
}

function renderCategoryChoices() {
  const selectedCategory = byId('category').value;
  byId('category').innerHTML = categories.map(name => `<option>${escapeHtml(name)}</option>`).join('');
  if (categories.includes(selectedCategory)) byId('category').value = selectedCategory;
  byId('filter-category').innerHTML =
    '<option value="">All Categories</option>' +
    categories.map(name => `<option>${escapeHtml(name)}</option>`).join('');
}

// past due date only counts as overdue if it's still not Done
function isOverdue(task) {
  return Boolean(isValidDate(task.dueDate) && task.dueDate < localDateString(new Date()) && task.status !== 'Done');
}

function render() {
  const search = byId('search').value.trim().toLowerCase();
  const category = byId('filter-category').value;
  const sortBy = byId('sort').value;

  const visibleTasks = tasks.filter(task =>
    (!search || task.title.toLowerCase().includes(search)) &&
    (!category || task.category === category)
  );

  const priorityRank = { High: 3, Medium: 2, Low: 1 };
  visibleTasks.sort((a, b) => {
    // '9999' shoves tasks without a due date to the bottom
    if (sortBy === 'due') return String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999'));
    if (sortBy === 'priority') return priorityRank[b.priority] - priorityRank[a.priority];
    return b.createdAt - a.createdAt;
  });

  byId('task-list').innerHTML = visibleTasks.map(task => `<tr>
    <td><strong>${escapeHtml(task.title)}</strong>${task.description ? `<span class="description">${escapeHtml(task.description)}</span>` : ''}${isOverdue(task) ? '<span class="badge text-bg-danger mt-1">Overdue</span>' : ''}</td>
    <td>${escapeHtml(task.category)}</td>
    <td>${escapeHtml(task.priority)}</td>
    <td>${formatDate(task.dueDate)}</td>
    <td><select class="form-select form-select-sm status-select" data-id="${escapeHtml(task.id)}" aria-label="Status for ${escapeHtml(task.title)}">${STATUSES.map(status => `<option${task.status === status ? ' selected' : ''}>${status}</option>`).join('')}</select></td>
    <td class="text-nowrap"><button class="btn btn-sm btn-outline-primary edit-button" data-id="${escapeHtml(task.id)}">Edit</button> <button class="btn btn-sm btn-outline-success complete-button" data-id="${escapeHtml(task.id)}" ${task.status === 'Done' ? 'disabled' : ''}>Complete</button> <button class="btn btn-sm btn-outline-danger delete-button" data-id="${escapeHtml(task.id)}">Delete</button></td>
  </tr>`).join('');

  byId('empty-message').textContent = tasks.length ? 'No tasks match your search or filters.' : 'No tasks yet.';
  byId('empty-message').classList.toggle('d-none', visibleTasks.length > 0);

  // update top counters
  byId('total-count').textContent = tasks.length;
  byId('pending-count').textContent = tasks.filter(task => task.status !== 'Done').length;
  byId('completed-count').textContent = tasks.filter(task => task.status === 'Done').length;
  renderDatePanel();
}

// group dated tasks chronologically for the right panel
function renderDatePanel() {
  const datedTasks = tasks
    .filter(task => isValidDate(task.dueDate))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const groups = new Map();
  datedTasks.forEach(task => {
    if (!groups.has(task.dueDate)) groups.set(task.dueDate, []);
    groups.get(task.dueDate).push(task);
  });

  byId('date-task-panel').innerHTML = [...groups.entries()].map(([date, dateTasks]) => `<section class="date-group">
    <h3 class="h6 mb-2">${formatDate(date)}</h3>
    ${dateTasks.map(task => `<button type="button" class="date-task text-start" data-id="${escapeHtml(task.id)}" aria-label="Edit ${escapeHtml(task.title)}"><strong>${escapeHtml(task.title)}</strong><span>${escapeHtml(task.category)} · ${escapeHtml(task.priority)} Priority · <span class="status-dot status-${task.status === 'Done' ? 'done' : task.status === 'In Progress' ? 'progress' : 'todo'}"></span>${escapeHtml(task.status)}</span></button>`).join('')}
  </section>`).join('');

  byId('date-panel-empty').classList.toggle('d-none', datedTasks.length > 0);
}

function startEditing(task) {
  editingId = task.id;
  byId('title').value = task.title;
  byId('description').value = task.description;
  byId('due-date').value = task.dueDate;
  byId('category').value = task.category;
  byId('priority').value = task.priority;
  byId('status').value = task.status;
  byId('form-heading').textContent = 'Edit Task';
  byId('submit-button').textContent = 'Save Changes';
  byId('cancel-edit').classList.remove('d-none');
  // scroll back up so it's obvious edit mode kicked in
  window.scrollTo({ top: 0, behavior: 'smooth' });
  byId('title').focus();
}

function resetForm() {
  form.reset();
  editingId = null;
  byId('form-heading').textContent = 'Add Task';
  byId('submit-button').textContent = 'Add Task';
  byId('cancel-edit').classList.add('d-none');
}

function editFromLink(event) {
  const trigger = event.target.closest('[data-id]');
  if (!trigger) return;
  const task = tasks.find(item => item.id === trigger.dataset.id);
  if (task) startEditing(task);
}

function changeTaskStatus(task, nextStatus) {
  const previousTasks = tasks;
  tasks = tasks.map(item => item.id === task.id ? { ...item, status: nextStatus } : item);
  if (saveTaskChanges(previousTasks)) render();
}

function applyTheme() {
  const dark = loadTheme();
  document.body.classList.toggle('theme-dark', dark);
  byId('theme-toggle').textContent = dark ? 'Light mode' : 'Dark mode';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  // lock submit briefly so spam-clicking doesn't spawn twin tasks
  if (isSaving) return;
  isSaving = true;
  byId('submit-button').disabled = true;

  const title = byId('title').value.trim();
  const dueDate = byId('due-date').value;
  const category = byId('category').value;
  const priority = byId('priority').value;
  const status = byId('status').value;
  const existingTask = tasks.find(task => task.id === editingId);

  if (!title || (dueDate && !isValidDate(dueDate)) || !categories.includes(category) || !PRIORITIES.includes(priority) || !STATUSES.includes(status)) {
    form.reportValidity();
    if (dueDate && !isValidDate(dueDate)) alert('Please enter a valid due date.');
    isSaving = false;
    byId('submit-button').disabled = false;
    return;
  }

  const task = {
    id: editingId || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    description: byId('description').value.trim(),
    dueDate,
    category,
    priority,
    status,
    createdAt: existingTask ? existingTask.createdAt : Date.now()
  };

  const previousTasks = tasks;
  tasks = existingTask ? tasks.map(item => item.id === editingId ? task : item) : [...tasks, task];
  if (saveTaskChanges(previousTasks)) {
    resetForm();
    render();
  }

  isSaving = false;
  byId('submit-button').disabled = false;
});

byId('cancel-edit').addEventListener('click', resetForm);
['search', 'filter-category', 'sort'].forEach(id =>
  byId(id).addEventListener(id === 'search' ? 'input' : 'change', render)
);

byId('task-list').addEventListener('click', event => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  const task = tasks.find(item => item.id === button.dataset.id);
  if (!task) return;

  if (button.classList.contains('edit-button')) startEditing(task);
  if (button.classList.contains('complete-button')) changeTaskStatus(task, 'Done');
  if (button.classList.contains('delete-button') && confirm(`Delete "${task.title}"?`)) {
    const previousTasks = tasks;
    tasks = tasks.filter(item => item.id !== task.id);
    if (saveTaskChanges(previousTasks)) render();
  }
});

byId('task-list').addEventListener('change', event => {
  if (!event.target.classList.contains('status-select')) return;
  const task = tasks.find(item => item.id === event.target.dataset.id);
  if (task && STATUSES.includes(event.target.value)) changeTaskStatus(task, event.target.value);
});

byId('date-task-panel').addEventListener('click', editFromLink);

byId('theme-toggle').addEventListener('click', () => {
  saveTheme(!document.body.classList.contains('theme-dark'));
  applyTheme();
});

// keep multiple tabs in sync, lowkey clutch
window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) tasks = normalizeTasks(loadTasks());
  renderCategoryChoices();
  render();
});

renderCategoryChoices();
applyTheme();
render();

// if someone clicked a task from calendar.html (?edit=...), pop open the editor and clean the url
const taskToEdit = new URLSearchParams(window.location.search).get('edit');
if (taskToEdit) {
  const task = tasks.find(item => item.id === taskToEdit);
  if (task) {
    startEditing(task);
    const editUrl = new URL(window.location.href);
    editUrl.searchParams.delete('edit');
    window.history.replaceState(null, '', `${editUrl.pathname}${editUrl.search}${editUrl.hash}`);
  }
}
