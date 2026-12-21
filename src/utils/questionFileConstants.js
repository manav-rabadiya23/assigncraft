/** File types the question readers accept (teacher's question files). */
export const QUESTION_FILE_EXTENSIONS = ["pdf", "docx", "txt"];

export const QUESTION_FILE_ACCEPT =
  ".pdf,.docx,.txt,application/pdf,text/plain," +
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const QUESTION_FILE_LABEL = "PDF, DOCX or TXT";

export function getFileExtension(file) {
  return file?.name?.split(".").pop()?.toLowerCase() || "";
}

export function isSupportedQuestionFile(file) {
  return QUESTION_FILE_EXTENSIONS.includes(getFileExtension(file));
}

const MB = 1024 * 1024;

/**
 * Largest file each reader will open. Without a limit a huge file can freeze the
 * browser tab for minutes (a 30 MB text file measured over 200 seconds).
 */
export const MAX_FILE_BYTES = {
  pdf: 25 * MB,
  docx: 25 * MB,
  txt: 5 * MB,
};

/** Scanned (OCR) pages are read one by one and take seconds each. */
export const MAX_OCR_PAGES = 40;

/** Returns a user-facing message when the file is too big, otherwise "". */
export function getFileSizeError(file) {
  const extension = getFileExtension(file);
  const limit = MAX_FILE_BYTES[extension];
  if (!limit || !file || file.size <= limit) return "";
  const sizeMb = (file.size / MB).toFixed(1);
  return `“${file.name}” is too large (${sizeMb} MB). ${extension.toUpperCase()} files can be up to ${limit / MB} MB.`;
}
