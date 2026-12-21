from # AssignCraft – Question Detection System

## Overview

The question detection system is the core of AssignCraft. It converts raw text extracted from PDF, DOCX, or TXT files into structured questions with statement, sample input, and sample output sections.

**Main Entry Point**: `src/utils/questionParser.js` → `detectQuestions(text, config)`

## How It Works

### 1. Text Preprocessing
```javascript
// Input text → normalized lines
const lines = String(text || "")
  .replace(/\r/g, "")
  .split("\n")
  .map(normalizeLine);  // Fixes bullets, NBSP, extra spaces
```

### 2. Numbering Style Detection (Auto-Detection)

The parser tries **5 numbering styles in order**, using the first one that forms a valid sequence (1, 2, 3...):

| Order | Style Name | Parser Function | Examples |
|-------|------------|-----------------|----------|
| 1 | **explicit** | `parseExplicitMarker` | `Q1`, `Q-2`, `Question 3`, `Que 4`, `Exercise 1`, `Experiment 2`, `Practical 3` |
| 2 | **numbered** | `parseNumberedMarker` | `1.`, `2)`, `10.Text`, bare `9.` |
| 3 | **bracket** | `parseBracketMarker` | `(1)`, `[2]`, `(3.)` |
| 4 | **roman** | `parseRomanMarker` | `I.`, `II)`, `IV -` |
| 5 | **letter** | `parseLetterMarker` | `a)`, `(b)`, `C.`, `D)` |

**Bold support**: All parsers handle `**1.**` via `withBold()` wrapper.

### 3. Candidate Collection

For each style, all matching lines become **candidates**:
```javascript
{
  type: "numbered",      // or "explicit", "bracket", "roman", "letter"
  number: 1,             // Parsed question number
  content: "Text after number",
  lineIndex: 42          // Position in document
}
```

### 4. Sub-List Filtering (`markListItems`)

**Critical feature**: Prevents menus/steps inside questions from becoming separate questions.

```javascript
// A numbered list is a SUB-LIST if:
1. Previous line ends with ":"  ("...with these options:")
2. Previous line says "the following/these/below" without sentence end
3. Numbers run sequentially (1, 2, 3) with ≤2 line gaps
```

Sub-list items get `subItem: true` and score **0.4** vs **1.0** for real questions.

### 5. Best Sequence Selection (`selectQuestionChain`)

Dynamic programming finds the **highest-scoring chain** of candidates that counts upward:

```javascript
// Score = sum of (step weight × unit weight)
// step = 1 → weight 1.0 (perfect)
// step = 2 or 3 → weight 0.7 (small skip tolerated)
// step > 3 → weight 0 (broken chain)
```

- Sub-items count less (0.4), so menus never beat real numbering
- Prefers nearest earlier marker on ties
- Returns array of candidate indices forming the question chain

### 6. Duplicate Number Handling

Two "2." in a row → new question **only if** previous question is complete (has Sample Input/Output):

```javascript
hasSampleBetween(prevLine, currLine) // Checks for "Sample Input:" etc.

duplicatesPrev = prev && prev.number === curr.number && hasSampleBetween(...)
duplicatesNext = prev && next && next.number === curr.number && ...
```

### 7. Block Extraction (`collectBlock`)

For each question start, collects lines until next question:

```javascript
collectBlock(lines, startIndex, endIndex, firstContent, config)
  → Filters ignored lines (shouldIgnoreLine)
  → Preserves blank lines (paragraph breaks)
  → Returns raw lines for buildQuestionBlock()
```

### 8. Question Block Building (`buildQuestionBlock`)

```javascript
buildQuestionBlock(rawLines, { rejoin: true })
  → Separates statement vs Sample I/O sections
  → matchSectionHeading() detects:
     - "Sample Input:" / "Expected Output:"
     - "Input:" / "Output:"
     - "Example:", "Test Case 1:"
     - Table headers (handled earlier in pdfLayout)
  → joinStatementLines() rejoins wrapped text
  → Returns { statement[], sections[] }
```

### 9. Output Formatting (`formatQuestionBlock`)

```javascript
formatQuestionBlock({ statement, sections })
  → Joins statement with \n
  → Adds "Label:\ncontent" for each section
  → Returns single string for textarea storage
```

### 10. Confidence Scoring

```javascript
if (sequence.jumps === 0) {
  confidence = explicit style? 98 : 94
} else {
  confidence = max(70, 88 - jumps × 4)
}
```

### 11. Fallback Modes (No Numbering Found)

1. **Bullets** (≥2 lines starting with •●▪◦*-) → confidence 78
2. **Smart Fallback** - Lines starting with task verbs (Write, Create, Explain...) or ending with ? → confidence 65
3. **None** → confidence 0, empty result

## Configuration (`config` parameter)

```javascript
const DEFAULT_PARSER_CONFIG = {
  ignoredHeadings: [],      // Exact headings to skip (case-insensitive)
  ignoredPatterns: [],      // Regex patterns to skip
};
```

**Python Course Config** (`src/python/parserConfig.js`):
```javascript
export const PYTHON_PARSER_CONFIG = {
  ignoredHeadings: [
    "Practical Assignment-1",
    "Data Types, Variables, and Literals",
    "Identifiers and Naming Rules",
    "Operators",
    "Decision Making & Control Flow Statements",
  ],
  ignoredPatterns: [
    /^smt\.\s+chandaben\b/i,
    /^bca\s+semester[\s-]*[ivxlcdm\d]+/i,
    /^practice\s+questions$/i,
  ],
};
```

## Line Filtering (`shouldIgnoreLine`)

Lines are skipped if:
- Empty or page break marker
- Page noise: `Page 1`, `1/5`, `Page 1 of 5`
- Matches `config.ignoredHeadings` (exact, case-insensitive)
- Matches `config.ignoredPatterns` (regex)

## Section Heading Detection (`matchSectionHeading`)

Recognizes these as Sample Input/Output separators:

| Pattern | Kind | Label |
|---------|------|-------|
| `Sample Input / Expected Output:` | both | "Sample Input / Expected Output" |
| `Sample Input:` / `Sample Output:` | input/output | "Sample Input" / "Expected Output" |
| `Expected Output:` / `Expected Result:` | output | "Expected Output" / "Expected Result" |
| `Example Input:` / `Test Output:` | input/output | "Example Input" / "Test Output" |
| `Example:` / `Test Case 1:` | example | "Example" / "Test Case 1" |
| `Input:` / `Output:` (bare) | input/output | "Input" / "Output" |

## Text Normalization (`normalizeLine`)

```javascript
export function normalizeLine(line) {
  return String(line)
    .replace(/[\uE000-\uF8FF]/g, "•")  // Private-use bullets
    .replace(/\u00a0/g, " ")            // NBSP
    .replace(/[ \t]+/g, " ")            // Multi-space
    .replace(/\s+([,.;:?!])/g, "$1")    // Space before punctuation
    .trim();
}
```

## Bold Handling

- **PDF/DOCX**: Bold detected during extraction → stored as `**text**`
- **TXT/Paste**: User types `**bold**` manually
- **Storage**: `**bold**` in textarea
- **Generators**: `splitBold()` → runs with `{text, bold}` for rendering

## Output Structure

```javascript
{
  questions: [           // Array of formatted strings for textareas
    "Statement line 1\nStatement line 2\n\nSample Input:\ninput\n\nExpected Output:\noutput",
    ...
  ],
  items: [               // Detailed objects for debugging
    {
      number: 1,
      statement: ["Statement line 1", "Statement line 2"],
      sections: [
        { kind: "input", label: "Sample Input", lines: ["input"] },
        { kind: "output", label: "Expected Output", lines: ["output"] }
      ],
      text: "Formatted string..."
    }
  ],
  warnings: [
    "Question numbers jump from 3 to 5; a question may be missing.",
    "Question 2 has the same text as question 1."
  ],
  usedFallback: false,   // True if bullet/smart fallback used
  format: "numbered",    // Detected style name
  confidence: 94         // 0-100
}
```

## Known Limitations & Edge Cases

| Limitation | Details |
|------------|---------|
| **Two-column pages** | Text order may be wrong (left column then right) |
| **Three-column tables** | Sample I/O tables with 3+ columns not split correctly |
| **Decorative text boxes** | May be read as content |
| **Non-English digits** | Not recognized (e.g., १, ۲) |
| **Letter numbering** | Only single letters (a-z), not aa, ab |
| **Roman numerals** | Up to 7 chars (supports ~MMMDCCLXXXVIII) |
| **OCR scanned PDFs** | Loses bold, tables become lines, lower accuracy |
| **Missing numbers** | Gap warning but continues; duplicate text warning but keeps both |
| **Nested lists** | Sub-bullets (◦) supported, but deep nesting limited |

## Testing

```bash
# Basic test
npm run test:parser -- path/to/file.pdf

# Verbose (shows each question)
SHOW=1 npm run test:parser -- path/to/file.pdf

# Output:
# ====== file.pdf  questions=5 format=numbered conf=94
# warnings: ["Question numbers jump from 2 to 4..."]
# 
# --- #1 (n=1)
# Statement line...
# Sample Input: ...
```