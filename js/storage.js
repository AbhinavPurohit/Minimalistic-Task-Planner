// Keep all browser storage access in one small helper file.
const STORAGE_KEY = 'simple-task-planner-tasks';

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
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
