// Stops the same question being added twice when a student pastes or uploads the same
// content again by mistake.

/** A comparison key: same question => same key, ignoring case, spacing, numbering and end punctuation. */
export function questionKey(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^(?:q(?:uestion)?\.?\s*)?\d{1,3}\s*[.):-]\s*/i, "")
    .replace(/[\s.?!:;,]+$/, "")
    .trim();
}

/**
 * Adds `incoming` questions to `existing`, skipping any that are already in `existing`.
 * Questions repeated *inside* one incoming batch are kept (a file may genuinely repeat itself).
 * @returns {{ merged: string[], added: string[], skipped: number }}
 */
export function mergeQuestions(existing, incoming) {
  const known = new Set((existing || []).map(questionKey));
  const added = [];
  let skipped = 0;
  for (const question of incoming || []) {
    const key = questionKey(question);
    if (key && known.has(key)) skipped += 1;
    else added.push(question);
  }
  return { merged: [...(existing || []), ...added], added, skipped };
}
