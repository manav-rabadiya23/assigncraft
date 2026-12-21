/** An error whose message is already written for the student; shown as-is. */
export class FileReadError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "FileReadError";
  }
}

/**
 * Turns a low-level reader error (pdf.js, mammoth, OCR) into a sentence a student
 * can act on. The original error is kept as `cause` for debugging.
 */
export function describeFileReadError(error, file) {
  if (error instanceof FileReadError) return error.message;

  const name = file?.name ? `“${file.name}”` : "This file";
  const text = `${error?.name || ""} ${error?.message || error || ""}`;

  if (/PasswordException|No password given|Incorrect Password/i.test(text)) {
    return `${name} is password-protected. Remove the password in your PDF app, then upload it again.`;
  }
  if (/InvalidPDF|Invalid PDF|MissingPDF|Missing PDF|FormatError|XRef/i.test(text)) {
    return `${name} isn't a valid PDF or is damaged. Try opening and re-saving it, then upload it again.`;
  }
  if (/zip|end of central directory|corrupted|not a valid/i.test(text) && /\.docx$/i.test(file?.name || "")) {
    return `${name} isn't a valid Word (.docx) file or is damaged. Open it in Word, save it again, then upload it.`;
  }
  if (/importScripts|NetworkError|Failed to fetch|Load failed|network/i.test(text)) {
    return `Reading scanned pages needs an internet connection the first time. Check your connection and try ${name} again.`;
  }
  return `${name} couldn't be read. Try another copy of the file, or paste the questions instead.`;
}
