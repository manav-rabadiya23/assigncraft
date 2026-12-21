# AssignCraft – Technical Architecture

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (Client)                          │
├─────────────────────────────────────────────────────────────────┤
│  React 19 + Vite 8 (ESM)                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Pages     │  │ Components  │  │      Utilities          │  │
│  │             │  │             │  │                         │  │
│  │ HomePage    │──▶│ UploadSec   │  │ questionParser.js       │  │
│  │ HowItWorks  │   │ QuestionsSec│  │ pdfExtractor.js         │  │
│  │ WhyAssign   │   │ DetailsSec  │  │ docxExtractor.js        │  │
│  │ Features    │   │ DocOptions  │  │ wordGenerator.js        │  │
│  │ About       │   │ TextStyle   │  │ pdfGenerator.js         │  │
│  │ ContinueAsg │   │ PreviewModal│  │ textStyles.js           │  │
│  │ JupyterTools│   │ ...         │  │ documentFields.js       │  │
│  └─────────────┘  └─────────────┘  │ profileStorage.js       │  │
│                                    │ ...                     │  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              Python Sub-System (Lazy Loaded)             │  │
│  │  ContinueAssignmentPage ──▶ continueAssignmentGenerator  │  │
│  │  JupyterToolsPage ──▶ jupyterNotebook, notebookPdf       │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                  │
│  State:  useState + useRef + localStorage + URL hash           │
│  Routing: React Router 7 (BrowserRouter, lazy routes)          │
│  Styling: Tailwind CSS 4 (CSS-first, no config file)           │
└─────────────────────────────────────────────────────────────────┘
```

## Core Data Flow

### 1. Question Detection Pipeline

```
File (PDF/DOCX/TXT)
       │
       ▼
┌──────────────────┐
│ questionFileReader.readQuestionFile()  │
│  ├── PDF → pdfExtractor.extractTextFromPdf()  │
│  │     ├── pdf.js text extraction           │
│  │     ├── pdfLayout.layoutPages()           │
│  │     │   ├── extractRows()                 │
│  │     │   ├── removeRepeatedNoiseRows()     │
│  │     │   └── rowsToPageLines()             │
│  │     └── OCR fallback (tesseract.js)       │
│  ├── DOCX → docxExtractor.extractTextFromDocx()│
│  │     ├── mammoth → HTML                    │
│  │     └── htmlToStructuredText()            │
│  └── TXT → textFileExtractor.extractTextFromTxt()│
└────────┬─────────┘
         │ Extracted text
         ▼
┌────────────────────────────────────────┐
│ questionParser.detectQuestions(text)   │
│  1. Normalize lines                    │
│  2. Try parser styles in order:        │
│     ├── Explicit (Q1, Exercise 1)      │
│     ├── Numbered (1., 2))              │
│     ├── Bracket ((1), [1])             │
│     ├── Roman (I., II.)                │
│     └── Letter (a), b.)                │
│  3. markListItems() - filter sub-lists │
│  4. selectQuestionChain() - longest run│
│  5. Handle duplicate numbers           │
│  6. collectBlock() - extract content   │
│  7. buildQuestionBlock() - structure   │
│  8. Fallback: bullets, task verbs      │
└────────┬───────────────────────────────┘
         │ Array of formatted questions
         ▼
   HomePage state: questions[]
```

### 2. Question Format (Storage & Rendering)

```
Raw extracted text
       │
       ▼
┌────────────────────────────────────────┐
│ questionFormat.buildQuestionBlock()    │
│  - Splits statement vs Sample I/O      │
│  - joinStatementLines() - rejoin wrapped│
│  - Returns { statement[], sections[] } │
└────────┬───────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────┐
│ questionFormat.formatQuestionBlock()   │
│  - Joins with \n\n for textarea storage│
└────────┬───────────────────────────────┘
         │
         ▼
   Stored as editable text:
   "Statement line 1\nStatement line 2\n\nSample Input:\ninput\n\nExpected Output:\noutput"
```

### 3. Document Generation (Word)

```
Payload { details, questions[], options }
       │
       ▼
┌────────────────────────────────────────┐
│ wordGenerator.generateWordAssignment() │
│  1. Parse each question (parseQuestionBlock)│
│  2. createQuestionParagraphs()          │
│     - Statement lines with indent       │
│     - Sample I/O blocks (label + mono)  │
│  3. createQuestionTable() per question  │
│     - Q-N label + content cell          │
│     - Code/Output/custom rows           │
│  4. createDetailsTable()                │
│  5. createHeader() / createFooter()     │
│  6. docx.Document + Packer.toBlob()     │
│  7. file-saver saveAs()                 │
└────────────────────────────────────────┘
```

### 4. Document Generation (PDF)

```
Payload { details, questions[], options }
       │
       ▼
┌────────────────────────────────────────┐
│ pdfGenerator.createAssignmentPdf()     │
│  1. jsPDF instance (A4, mm)            │
│  2. drawHeader() / drawFooter() per pg │
│  3. drawDetailsTable()                 │
│  4. drawQuestionTable() per question   │
│     - buildQuestionLines()             │
│     - wrapRich() for bold + wrap       │
│     - Page splitting for long questions│
│  5. Header/footer drawn on all pages   │
│  6. pdf.save() / pdf.output('blob')    │
└────────────────────────────────────────┘
```

### 5. Python Tools Pipeline

```
JupyterToolsPage (Create)
       │
       ▼
detectQuestions(text, PYTHON_PARSER_CONFIG)
       │
       ▼
cleanNotebookQuestion()  (strip number)
       │
       ▼
jupyterNotebook.createPythonNotebook()
       │
       ├── createAssignmentHeaderCell()
       ├── createMarkdownCell() per question
       │     parseQuestionBlock() → statement + sections
       │     escapeMarkdownKeepBold()
       │     Samples → fenced code blocks
       └── createCodeCell() per question
       │
       ▼
downloadNotebook() → .ipynb file
```

```
JupyterToolsPage (Continue)
       │
       ▼
readNotebookFile() → { notebook, inspection }
       │
       ▼
compareTeacherQuestionsWithNotebook()
       │
       ├── getNotebookQuestions() - parse markdown cells
       ├── questionsAreSame() - Dice coefficient (0.88 threshold)
       └── Positional duplicate detection
       │
       ▼
continuePythonNotebook() - appends new cells
       │
       ▼
downloadNotebook() → continued.ipynb
```

```
Notebook → PDF
       │
       ▼
notebookPdf.generateNotebookPdf()
       │
       ├── parseMarkdownBlocks() - headings, bullets, code, samples
       ├── Light Python syntax highlighting (regex tokenizer)
       ├── Image rendering (base64 → jsPDF.addImage)
       ├── Details table from header cell (auto-parse "SEM-5 DIV-3")
       └── Footer: name | ID | Page x of y
```

### 6. Continue Assignment Pipeline

```
ContinueAssignmentPage
       │
       ▼
inspectCompletedAssignment(completed.docx)
       │
       ├── JSZip.loadAsync() → word/document.xml
       ├── DOMParser → extract Q-N labels
       ├── Regex: Q-1, Q 12, Question 12
       └── Returns { lastQuestionNumber, existingQuestions[] }
       │
       ▼
detectQuestions(teacherFile.text, PYTHON_PARSER_CONFIG)
       │
       ▼
compareTeacherQuestionsWithCompletedAssignment()
       │
       ├── cleanContinuationQuestion() - strip numbers
       ├── questionsAreSame() - normalize + Dice (0.88)
       ├── Positional duplicate (full updated assignment)
       └── Returns { duplicateCount, newQuestions[] }
       │
       ▼
generateContinuedAssignment()
       │
       ├── JSZip.loadAsync(original.docx)
       ├── Build continuation XML (tables with Q-N, Code, Output)
       ├── Insert before </w:body> or <w:sectPr>
       └── Save as -continued.docx
```

## State Management

### HomePage (Main Wizard)
```javascript
// Step from URL hash
const step = stepFromHash(location.hash);  // 1-4

// Form state
questions[]           // Array of formatted question strings
details{}             // Course, name, ID, division, subject, code, assignment#
customDetails[]       // [{id, label, value}]
documentOptions{}     // All layout + style options
uploadedFiles[]       // File records for display
pastedQuestions       // Textarea content
detectionReport       // Warnings for "Report this file"
```

### Persistence
- **localStorage** (`profileStorage.js`):
  - `assignment-generator-profile`: {courseName, fullName, studentId, division, semester}
  - `assigncraft-text-style`: Full text style object
- **URL Hash**: `#step-1` to `#step-4` for wizard navigation
- **Component State**: All form inputs, UI toggles

## Routing

```jsx
// App.jsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/continue-assignment" element={<ContinueAssignmentPage />} />  // lazy
    <Route path="/jupyter-tools" element={<JupyterToolsPage />} />              // lazy
    <Route path="/how-it-works" element={<HowItWorksPage />} />
    <Route path="/why-assigncraft" element={<WhyAssignCraftPage />} />
    <Route path="/features" element={<FeaturesPage />} />
    <Route path="/about" element={<AboutPage />} />
  </Routes>
</BrowserRouter>
```

## Lazy Loading

- `ContinueAssignmentPage` and `JupyterToolsPage` loaded via `React.lazy()`
- Separate chunks: `ContinueAssignmentPage-*.js`, `JupyterToolsPage-*.js`
- `Suspense` fallback in `App.jsx`

## Styling System (Tailwind CSS 4)

- **CSS-first**: `@import "tailwindcss";` in `index.css`
- **No tailwind.config.js** - uses CSS variables and `@theme`
- **Custom colors**: Defined in `index.css` via `@theme`
- **Component styles**: Co-located in JSX via className
- **Global styles**: `App.css` (minimal), `index.css` (Tailwind + base)

## Text Styling Architecture

```
textStyles.js (single source of truth)
       │
       ├── PRESETS (classic, modern, compact)
       ├── FONT_OPTIONS (11 fonts with kind: serif/sans/mono)
       ├── STYLE_PARTS (7 document parts)
       ├── normalizeTextStyle() - validates & merges with preset
       ├── getPartStyle() - extracts part for generators
       ├── cssTextStyle() - inline styles for preview
       ├── wordRunProps() - docx TextRun props
       ├── pdfFontFor() - maps to jsPDF fonts (times/helvetica/courier)
       └── localStorage sync (loadSavedTextStyle/saveTextStyle)
```

**Consumers**:
- `TextStyleSection.jsx` - Editor UI
- `wordGenerator.js` - DOCX generation
- `pdfGenerator.js` - PDF generation
- `PreviewModal.jsx` - Live preview
- `LivePreview` (in TextStyleSection) - Real-time preview

## Key Design Patterns

### 1. Utility-First Modules
Each utility file exports pure functions:
- No side effects (except localStorage helpers)
- Easy to test, reuse, compose
- JSDoc comments for types

### 2. Parser Config Injection
```javascript
detectQuestions(text, config = DEFAULT_PARSER_CONFIG)
```
- Generic parser in `src/utils/questionParser.js`
- Course-specific config in `src/python/parserConfig.js`
- Easy to add new courses

### 3. Question Format Abstraction
```javascript
// Single format definition in questionFormat.js
buildQuestionBlock()  // raw lines → structured
formatQuestionBlock() // structured → storage text
parseQuestionBlock()  // storage text → structured
```
- Used by parser, generators, preview, Jupyter tools
- Bold stored as `**text**` for editability

### 4. Document Fields Separation
```javascript
// documentFields.js
getSelectedDetailRows()  // Top table
getSelectedHeaderParts() // Header
getSelectedFooterParts() // Footer
```
- Three independent field lists
- Custom details integrated via `custom:${id}` keys
- Duplicate detection warns user

### 5. Generator Separation
- `wordGenerator.js` - DOCX only (docx library)
- `pdfGenerator.js` - PDF only (jsPDF)
- Both consume same payload structure
- PreviewModal duplicates rendering logic in React

## Performance Considerations

### Bundle Size
- Main chunk: ~2.1 MB (623 KB gzipped)
- Heavy deps: pdfjs-dist (1.2 MB worker), tesseract.js, docx, jsPDF, mammoth
- Python pages lazy-loaded (~40-60 KB each gzipped)

### Optimization Opportunities
1. **Dynamic imports** for heavy utils (pdfExtractor, wordGenerator)
2. **Web Workers** for parser (already used by pdf.js, tesseract)
3. **Code splitting** by route (done)
4. **Tree shaking** - ESM helps, but some libs not fully tree-shakeable

### Memory
- PDF extraction creates canvas per page (OCR)
- Large files may cause memory pressure
- Cleanup: `canvas.remove()`, `worker.terminate()`

## Security

- **No backend** - all processing client-side
- **No data upload** - files never leave browser
- **localStorage only** - no cookies, no tracking
- **Content Security Policy** - not configured (Vite default)
- **XSS prevention** - React auto-escapes, but `dangerouslySetInnerHTML` not used
- **PDF/Word generation** - client-side only, no server processing

## Testing Strategy

### Current
- Manual testing via UI
- CLI parser test: `npm run test:parser -- file.pdf`
- `SHOW=1` for verbose question output

### Recommended Additions
- Unit tests for `questionParser.js`, `questionFormat.js`, `textStyles.js`
- Integration tests for file upload → question detection
- Visual regression for PDF/Word output
- E2E tests for wizard flow (Cypress/Playwright)

## Extensibility Points

| Area | How to Extend |
|------|---------------|
| **New Course** | Add `parserConfig.js` with `ignoredHeadings`, `ignoredPatterns` |
| **New Numbering Style** | Add parser function in `questionParser.js`, add to `parsers` array |
| **New Sample Header** | Add regex in `sampleHeaders.js` (`inputHeaderLabel`, `outputHeaderLabel`) |
| **New Export Format** | Create new generator in `utils/`, follow payload pattern |
| **New Text Style Part** | Add to `STYLE_PARTS` in `textStyles.js`, update generators |
| **New Answer Section** | Handled dynamically via `customAnswerSections` |
| **New Detail Field** | Add to `DETAIL_FIELD_DEFINITIONS` in `documentFields.js` |