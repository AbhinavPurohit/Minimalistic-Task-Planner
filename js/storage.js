/*
 * AI Assistance: ChatGPT was used to assist with parts of the
 * LocalStorage implementation and data persistence logic.
 * The resulting code was reviewed and adapted for this project.
 */
// keeping all localStorage stuff in one file so i don't lose my mind
const STORAGE_KEY = 'simple-task-planner-tasks';
const THEME_KEY = 'simple-task-planner-theme';
const DEFAULT_CATEGORIES = ['Personal', 'College', 'Work', 'Other'];

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    // if localStorage got corrupted somehow, just start fresh instead of crashing
    return [];
  }
}

function validStoredDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  // js Date rolls fake dates like Feb 30 into March, so double-check it didn't shift
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

// clean up weird or old saved objects so the UI doesn't trip over missing fields
function normalizeTasks(records) {
  return records
    .filter(task => task && typeof task === 'object' && !Array.isArray(task))
    .map((task, index) => ({
      id: typeof task.id === 'string' && task.id ? task.id : `saved-${index}`,
      title: typeof task.title === 'string' ? task.title.trim() : '',
      description: typeof task.description === 'string' ? task.description : '',
      dueDate: validStoredDate(task.dueDate) ? task.dueDate : '',
      category: DEFAULT_CATEGORIES.includes(task.category) ? task.category : 'Other',
      priority: ['Low', 'Medium', 'High'].includes(task.priority) ? task.priority : 'Medium',
      status: ['To Do', 'In Progress', 'Done'].includes(task.status) ? task.status : 'To Do',
      createdAt: Number.isFinite(Number(task.createdAt)) ? Number(task.createdAt) : Date.now()
    }))
    // no empty ghost tasks allowed
    .filter(task => task.title);
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    // private mode or full quota hits here
    console.error('Could not save tasks to LocalStorage:', error);
    return false;
  }
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark';
  } catch {
    return false;
  }
}

function saveTheme(isDark) {
  try {
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  } catch (error) {
    console.error('Could not save theme preference:', error);
  }
}
