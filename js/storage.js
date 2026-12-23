// Keep all browser storage access in one small helper file.
const STORAGE_KEY = 'simple-task-planner-tasks';
const CATEGORY_KEY = 'simple-task-planner-categories';
const THEME_KEY = 'simple-task-planner-theme';
const DEFAULT_CATEGORIES = ['Personal', 'College', 'Work', 'Other'];

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function validStoredDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function normalizeTasks(records) {
  return records.filter(task => task && typeof task === 'object' && !Array.isArray(task)).map((task, index) => ({
    id: typeof task.id === 'string' && task.id ? task.id : `saved-${index}`,
    title: typeof task.title === 'string' ? task.title.trim() : '',
    description: typeof task.description === 'string' ? task.description : '',
    dueDate: validStoredDate(task.dueDate) ? task.dueDate : '',
    category: typeof task.category === 'string' && task.category.trim() ? task.category.trim() : 'Other',
    priority: ['Low', 'Medium', 'High'].includes(task.priority) ? task.priority : 'Medium',
    status: ['To Do', 'In Progress', 'Done'].includes(task.status) ? task.status : 'To Do',
    createdAt: Number.isFinite(Number(task.createdAt)) ? Number(task.createdAt) : Date.now()
  })).filter(task => task.title);
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error('Could not save tasks to LocalStorage:', error);
    return false;
  }
}

function loadCategories() {
  try {
    const saved = JSON.parse(localStorage.getItem(CATEGORY_KEY) || '[]');
    const custom = Array.isArray(saved) ? saved.filter(name => typeof name === 'string') : [];
    return [...DEFAULT_CATEGORIES, ...custom.filter(name => !DEFAULT_CATEGORIES.includes(name))];
  } catch {
    return [...DEFAULT_CATEGORIES];
  }
}

function saveCategories(categories) {
  try {
    const custom = categories.filter(name => !DEFAULT_CATEGORIES.includes(name));
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(custom));
    return true;
  } catch (error) {
    console.error('Could not save categories to LocalStorage:', error);
    return false;
  }
}

function loadTheme() {
  try { return localStorage.getItem(THEME_KEY) === 'dark'; }
  catch { return false; }
}

function saveTheme(isDark) {
  try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); }
  catch (error) { console.error('Could not save theme preference:', error); }
}
