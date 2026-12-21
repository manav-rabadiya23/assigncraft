const STORAGE_KEY = "assigncraft_error_logs";
const MAX_LOGS = 500;

function getStoredLogs() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveLogs(logs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(-MAX_LOGS)));
  } catch (e) {
    console.error("Failed to save error logs:", e);
  }
}

export function logError(error, context = {}) {
  const logs = getStoredLogs();
  const errorEntry = {
    id: `err_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    timestamp: new Date().toISOString(),
    message: error?.message || String(error),
    stack: error?.stack,
    url: window.location.href,
    userAgent: navigator.userAgent,
    context,
  };
  logs.push(errorEntry);
  saveLogs(logs);
  return errorEntry.id;
}

export function getErrors() {
  return getStoredLogs().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export function clearErrors() {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportErrors() {
  const logs = getStoredLogs();
  const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `assigncraft-errors-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}