# AssignCraft – Internal API Documentation

## Core Utilities

### `questionParser.js`

#### `detectQuestions(text, config = DEFAULT_PARSER_CONFIG)`
Main question detection function.

**Parameters:**
- `text` (string): Raw text from file
- `config` (object): Parser configuration
  - `ignoredHeadings` (string[]): Exact headings to skip
  - `ignoredPatterns` (RegExp[]): Regex patterns to skip

**Returns:**
```javascript
{
  questions: string[],           // Formatted for textareas
  items: QuestionItem[],         // Detailed objects
  warnings: string[],            // Detection warnings
  usedFallback: boolean,         // True if bullet/smart fallback
  format: string,                // Detected style name
  confidence: number             // 0-100
}
```

**QuestionItem:**
```javascript
{
  number: number|null,
  statement: string[],
  sections: Section[],
  text: string
}
```

**Section:**
```javascript
{
  kind: "input"|"output"|"both"|"example",
  label: string,
  lines: string[]
}
```

#### `shouldIgnoreLine(line, config)`
Checks if line should be skipped (page noise, headers, config patterns).

#### `normalizeLine(line)`
Normalizes line: fixes bullets, NBSP, extra spaces, punctuation spacing.

---

### `questionFormat.js`

#### `buildQuestionBlock(rawLines, { rejoin = true })`
Converts raw question lines to structured format.

**Parameters:**
- `rawLines` (string[]): Lines of one question
- `rejoin` (boolean): Rejoin wrapped lines (true for fresh extraction)

**Returns:** `{ statement: string[], sections: Section[] }`

#### `formatQuestionBlock({ statement, sections })`
Converts structured question to storage string.

**Returns:** `string` (for textarea)

#### `parseQuestionBlock(text, { rejoin = false })`
Parses storage string back to structure.

**Returns:** `{ statement: string[], sections: Section[] }`

#### `matchSectionHeading(line)`
Detects Sample Input/Output headings.

**Returns:** `{ kind, label, rest } | null`

#### `joinStatementLines(rawLines)`
Rejoins wrapped statement lines, keeps bullets/steps separate.

#### `stripBold(text)`
Removes `**` markers.

#### `splitBold(text)`
Splits text into `{ text, bold }` runs.

#### `mergeBold(text)`
Merges adjacent `****` pairs.

#### `stripQuestionNumber(value)`
Removes Q1., 1), Exercise 1: prefixes.

#### `getQuestionStatement(text)`
Returns statement as single line (for comparison).

---

### `questionFileReader.js`

#### `readQuestionFile(file, { onProgress })`
Reads PDF/DOCX/TXT file.

**Parameters:**
- `file` (File): Uploaded file
- `onProgress` (function): Progress callback `{ message, phase, progress }`

**Returns:** `Promise<{ text, usedOcr, extension }>`

#### `isSupportedQuestionFile(file)`
Checks if file extension is pdf, docx, or txt.

#### `getFileExtension(file)`
Returns lowercase extension.

**Constants:**
- `QUESTION_FILE_EXTENSIONS = ["pdf", "docx", "txt"]`
- `QUESTION_FILE_ACCEPT` (MIME types for input accept)
- `QUESTION_FILE_LABEL = "PDF, DOCX or TXT"`

---

### `pdfExtractor.js`

#### `extractTextFromPdf(file, { onProgress })`
Extracts text from PDF with OCR fallback.

**Returns:** `Promise<{ text, usedOcr, pageCount }>`

**Process:**
1. pdf.js text extraction + layout analysis
2. If < 40 readable chars → OCR with tesseract.js
3. Progress callbacks for UI

---

### `pdfLayout.js`

#### `layoutPages(pagesOfItems)`
Full pipeline: pdf.js items → clean lines per page.

**Returns:** `string[][]` (pages of lines)

**Internal Functions:**
- `extractRows(items)` - Items → visual rows
- `removeRepeatedNoiseRows(pages)` - Removes repeated headers/footers
- `rowsToPageLines(pages)` - Rows → text lines, handles table continuation

#### `markBoldItems(items, getFont)`
Tags pdf.js items with `bold` property.

#### `findTableHeader(row)`
Detects "Sample Input | Expected Output" table headers.

#### `isPageNumberRow(text)`
Checks if row is page number.

---

### `docxExtractor.js`

#### `extractTextFromDocx(file)`
Extracts structured text from DOCX.

**Process:**
1. mammoth.convertToHtml() → HTML
2. htmlToStructuredText() → lines with numbering
3. Fallback: mammoth.extractRawText()

#### `htmlToStructuredText(html, parseHtml)`
Converts mammoth HTML to structured lines.

**Handles:**
- Tables (Sample I/O → headed sections)
- Ordered/unordered lists (restores numbering)
- Headings (bold text)
- Bold/italic preservation

---

### `pastedQuestions.js`

#### `parsePastedQuestions(text)`
Parses pasted text to questions.

**Priority:**
1. `detectQuestions()` if >1 question
2. Blank-line separated paragraphs
3. Each non-empty line

---

### `textStyles.js`

#### `normalizeTextStyle(saved)`
Validates and merges saved style with preset.

**Returns:** Complete style object:
```javascript
{
  preset: "classic"|"modern"|"compact",
  lineSpacing: number,
  parts: {
    title: PartStyle,
    details: PartStyle,
    labels: PartStyle,
    question: PartStyle,
    sampleLabel: PartStyle,
    sample: PartStyle,
    headerFooter: PartStyle
  }
}
```

#### `presetTextStyle(presetKey)`
Returns complete style for a preset.

#### `isPresetUnchanged(style)`
Checks if style matches its preset exactly.

#### `getPartStyle(options, key)`
Extracts part style from options.

#### `getLineSpacing(options)`
Extracts line spacing from options.

#### `loadSavedTextStyle()`
Loads from localStorage (`assigncraft-text-style`).

#### `saveTextStyle(style)`
Saves to localStorage.

#### `cssTextStyle(style, extra)`
Returns CSS-in-JS object for preview.

#### `wordRunProps(style, extra)`
Returns docx TextRun properties.

#### `pdfFontFor(style, extraBold)`
Maps font to jsPDF family (times/helvetica/courier).

#### `lineHeightMm(size, spacing)`
Calculates line height in mm.

---

### `documentFields.js`

#### `getSelectedDetailRows(details, options)`
Returns `[[label, value], ...]` for details table.

#### `getSelectedHeaderParts(details, options)`
Returns `[value, ...]` for header.

#### `getSelectedFooterParts(details, options)`
Returns `[value, ...]` for footer.

#### `getOrderedFields(details, options, area)`
Returns ordered field definitions for area.

---

### `profileStorage.js`

#### `getSavedProfile()`
Returns `{ courseName, fullName, studentId, division }` from localStorage.

#### `saveProfile(details)`
Saves profile fields to localStorage.

#### `getSavedNotebookProfile()`
Returns `{ name, id, course, division, semester }` for Jupyter tools.

#### `saveNotebookProfile(details)`
Saves notebook profile.

#### `clearSavedProfile()`
Removes profile from localStorage.

---

### `wordGenerator.js`

#### `generateWordAssignment({ details, questions, options })`
Generates and downloads `.docx`.

**Options used:**
- `showDetailsTable`, `tableFields`, `tableFieldOrder`
- `headerMode`, `headerFields`, `headerFieldOrder`
- `footerMode`, `footerFields`, `footerFieldOrder`
- `showPageNumbers`
- `includeCode`, `includeOutput`, `includeSamples`
- `customAnswerSections`
- `textStyle` (full style object)

---

### `pdfGenerator.js`

#### `createAssignmentPdf({ details, questions, options })`
Returns jsPDF instance.

#### `downloadAssignmentPdf(payload)`
Downloads PDF via `pdf.save()`.

#### `printAssignmentPdf(payload)`
Opens printable PDF in new window.

---

### `textUtils.js`

#### `normalizeLine(line)`
Exported from questionParser (shared).

---

### `sampleHeaders.js`

#### `inputHeaderLabel(text)`
Recognizes input column headers.

**Returns:** `"Sample Input"` | `"Example Input"` | `"Test Input"` | `"Input"` | `null`

#### `outputHeaderLabel(text)`
Recognizes output column headers.

**Returns:** `"Expected Output"` | `"Sample Output"` | `"Test Output"` | `"Result"` | `null`

---

### `pdfText.js`

#### `toPdfSafeText(text)`
Maps Unicode to Latin-1 safe equivalents for jsPDF.

---

### `fileName.js`

#### `createAssignmentBaseName(details)`
Generates filename: `ASSIGNMENT-{num}-{subject}-{name}`.

---

## Python Utilities (`src/python/utils/`)

### `jupyterNotebook.js`

#### `createPythonNotebook(questions, studentDetails, { includeSamples })`
Returns `.ipynb` object.

#### `continuePythonNotebook(originalNotebook, questions, lastQuestionNumber, { includeSamples })`
Returns continued notebook.

#### `compareTeacherQuestionsWithNotebook(notebook, teacherQuestions)`
Returns comparison result.

#### `readNotebookFile(file)`
Returns `{ notebook, inspection }`.

#### `inspectNotebook(notebook)`
Returns `{ lastQuestionNumber, questionCount, cellCount, codeCellCount, outputCount }`.

#### `downloadNotebook(notebook, fileName)`
Triggers download.

#### `cleanNotebookQuestion(question)`
Strips question number.

#### `getNotebookQuestions(notebook)`
Extracts questions from markdown cells.

---

### `continueAssignmentGenerator.js`

#### `inspectCompletedAssignment(file)`
Reads completed `.docx`, returns:
```javascript
{
  lastQuestionNumber,
  questionCount,
  questionNumbers: number[],
  existingQuestions: [{ number, text }],
  mediaCount
}
```

#### `compareTeacherQuestionsWithCompletedAssignment(completedInspection, teacherQuestions)`
Returns comparison with duplicates/new.

#### `generateContinuedAssignment({ completedFile, questions, lastQuestionNumber, includeSamples })`
Appends questions to DOCX, downloads `-continued.docx`.

---

### `notebookPdf.js`

#### `generateNotebookPdf(notebook, options)`
Generates PDF from notebook.

**Options:**
- `fileName`, `title`
- `showCellLabels`, `showExecutionCounts`
- `includeSamples`, `highlightCode`

---

## Constants

### `defaults.js`
- `PROFILE_STORAGE_KEY`
- `PORTFOLIO_URL`, `DEVLOKS_URL`
- `EMPTY_DETAILS`
- `HEADER_FIELD_OPTIONS`
- `DEFAULT_DOCUMENT_OPTIONS`

### `contact.js`
- `CONTACT_WHATSAPP`, `CONTACT_EMAIL`
- `OWNER_PHONE_DISPLAY`, `OWNER_PHONE_LINK`
- `CONTACT_TOPICS`

### `parserConfig.js` (Python)
- `PYTHON_PARSER_CONFIG`

### `constants.js` (Python)
- `DEFAULT_PYTHON_SUBJECT`

---

## React Component Props

### `HomePage` (Main Wizard)
State managed internally, no props.

### `UploadSection`
```javascript
{
  isReading: boolean,
  uploadedFiles: FileRecord[],
  onUpload: (event) => void,
  onRemoveFile: (id) => void,
  onClearFiles: () => void,
  progressMessage: string,
  pastedQuestions: string,
  onPastedQuestionsChange: (string) => void,
  onAddPastedQuestions: () => void
}
```

### `QuestionsSection`
```javascript
{
  questions: string[],
  questionRefs: { current: HTMLElement[] },
  onUpdate: (index, value) => void,
  onAddEnd: () => void,
  onAddBefore: (index) => void,
  onAddAfter: (index) => void,
  onDelete: (index) => void,
  onMove: (index, "up"|"down") => void,
  onReorder: (sourceIndex, targetIndex) => void,
  onClear: () => void
}
```

### `AssignmentDetailsSection`
```javascript
{
  details: DetailFields,
  onChange: (event) => void,
  customDetails: CustomDetail[],
  onAddCustomDetail: (detail) => boolean,
  onUpdateCustomDetail: (id, changes) => boolean,
  onDeleteCustomDetail: (id) => void
}
```

### `DocumentOptions`
```javascript
{
  options: DocumentOptions,
  customDetails: CustomDetail[],
  onToggleDetailsTable: () => void,
  onToggleTableField: (key) => void,
  onReorderTableField: (order[]) => void,
  onSetHeaderMode: (mode) => void,
  onToggleHeaderField: (key) => void,
  onReorderHeaderField: (order[]) => void,
  onSetFooterMode: (mode) => void,
  onToggleFooterField: (key) => void,
  onReorderFooterField: (order[]) => void,
  onTogglePageNumbers: () => void,
  onToggleCode: () => void,
  onToggleOutput: () => void,
  onToggleSamples: () => void,
  onAddCustomAnswerSection: (name) => boolean,
  onToggleCustomAnswerSection: (id) => void,
  onRenameCustomAnswerSection: (id, name) => boolean,
  onDeleteCustomAnswerSection: (id) => void
}
```

### `TextStyleSection`
```javascript
{
  options: { textStyle: TextStyle },
  onChange: (newStyle) => void
}
```

### `PreviewModal`
```javascript
{
  details: DetailFields,
  questions: string[],
  options: DocumentOptions,
  onClose: () => void,
  onDownloadWord: () => void,
  onDownloadPdf: () => void,
  onPrint: () => void,
  isGenerating: boolean
}
```

---

## Type Definitions (JSDoc)

### `DetailFields`
```javascript
{
  courseName: string,
  fullName: string,
  studentId: string,
  division: string,
  subject: string,
  subjectCode: string,
  assignmentNumber: string,
  customDetails: CustomDetail[]
}
```

### `CustomDetail`
```javascript
{
  id: string,
  label: string,
  value: string
}
```

### `DocumentOptions`
```javascript
{
  showDetailsTable: boolean,
  headerMode: "none"|"first"|"every",
  footerMode: "none"|"first"|"every",
  showPageNumbers: boolean,
  includeCode: boolean,
  includeOutput: boolean,
  includeSamples: boolean,
  customAnswerSections: CustomAnswerSection[],
  tableFieldOrder: string[],
  tableFields: Record<string, boolean>,
  headerFieldOrder: string[],
  headerFields: Record<string, boolean>,
  footerFieldOrder: string[],
  footerFields: Record<string, boolean>,
  textStyle: TextStyle
}
```

### `CustomAnswerSection`
```javascript
{
  id: string,
  label: string,
  enabled: boolean
}
```

### `FileRecord`
```javascript
{
  id: string,
  name: string,
  type: "PDF"|"DOCX"|"TXT",
  questionCount: number,
  usedOcr: boolean
}
```

### `TextStyle` (see textStyles.js)
```javascript
{
  preset: string,
  lineSpacing: number,
  parts: Record<string, PartStyle>
}
```

### `PartStyle`
```javascript
{
  font: string,
  size: number,
  bold: boolean,
  italic: boolean,
  underline: boolean,
  color: string,
  align: "left"|"center"|"right"|"justify"
}
```