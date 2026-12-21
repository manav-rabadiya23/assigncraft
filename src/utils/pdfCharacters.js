import { getSelectedDetailRows, getSelectedFooterParts, getSelectedHeaderParts } from "./documentFields";

// The PDF export uses the standard PDF fonts (Times, Helvetica, Courier). Those fonts can only
// draw Western European (Windows-1252) characters, so anything else, such as Hindi, Gujarati,
// Japanese, Arabic, emoji or maths symbols, is printed as "?". The Word export keeps every
// character. These helpers let the app warn the student before they download a lossy PDF.

// Characters Windows-1252 has in the 0x80-0x9F range (outside Latin-1).
const CP1252_EXTRA = new Set("€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ");

// Characters the PDF generator already maps to a readable ASCII substitute.
export function canRenderInPdf(char) {
  const code = char.codePointAt(0);
  if (code === 0x0a || code === 0x0d || code === 0x09) return true;
  if (code >= 0x20 && code <= 0x7e) return true;
  if (code >= 0xa0 && code <= 0xff) return true;
  return CP1252_EXTRA.has(char);
}

/** Unique characters in `text` that the PDF fonts cannot draw (in order of first appearance). */
export function findUnsupportedPdfCharacters(text) {
  const found = new Set();
  for (const char of String(text ?? "")) {
    if (!canRenderInPdf(char)) found.add(char);
  }
  return [...found];
}

/**
 * Collects the text the PDF will actually print, using the same "selected fields" helpers as the
 * generator, so a detail the student switched off never triggers a warning.
 */
export function collectPdfText({ details = {}, questions = [], options = {} } = {}) {
  const parts = [details.subject, details.assignmentNumber]; // used for the document title
  getSelectedDetailRows(details, options).forEach(([label, value]) => parts.push(label, value));
  parts.push(...getSelectedHeaderParts(details, options), ...getSelectedFooterParts(details, options));
  (questions || []).forEach((question) => parts.push(typeof question === "string" ? question : question?.text));
  (options?.customAnswerSections || []).forEach((section) => {
    if (section?.enabled) parts.push(section.label);
  });
  return parts.filter((part) => typeof part === "string" && part).join("\n");
}

/** A student-friendly sentence, or "" when everything can be drawn. */
export function describeUnsupportedPdfCharacters(payload) {
  const missing = findUnsupportedPdfCharacters(collectPdfText(payload));
  if (!missing.length) return "";
  const sample = missing.slice(0, 5).join(" ");
  const more = missing.length > 5 ? ` and ${missing.length - 5} more` : "";
  return `Some characters (${sample}${more}) can't be shown in a PDF and will appear as “?”. Use Download Word to keep them.`;
}
