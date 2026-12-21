// Keeps the student's question list safe across a page refresh or a visit to another page.
// Uses sessionStorage, so the draft disappears when the browser tab is closed and is never
// shared with other tabs or kept on a shared computer afterwards.

const KEY = "assigncraft-draft-v1";
const MAX_BYTES = 2 * 1024 * 1024; // don't try to store something huge

export function loadDraft() {
  try {
    const data = JSON.parse(sessionStorage.getItem(KEY));
    if (!data || !Array.isArray(data.questions)) return null;
    const questions = data.questions.filter((q) => typeof q === "string");
    if (!questions.length) return null;
    const uploadedFiles = Array.isArray(data.uploadedFiles)
      ? data.uploadedFiles.filter((f) => f && typeof f.id === "string" && typeof f.name === "string")
      : [];
    return { questions, uploadedFiles };
  } catch {
    return null;
  }
}

export function saveDraft(questions, uploadedFiles = []) {
  try {
    if (!questions || !questions.length) {
      sessionStorage.removeItem(KEY);
      return true;
    }
    const payload = JSON.stringify({ questions, uploadedFiles });
    if (payload.length > MAX_BYTES) return false;
    sessionStorage.setItem(KEY, payload);
    return true;
  } catch {
    return false; // storage full or blocked: the app keeps working, it just can't remember
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
