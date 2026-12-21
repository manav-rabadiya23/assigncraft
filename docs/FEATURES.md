# AssignCraft – Features

## Core Assignment Generator (Home Page)

### 1. Question Input Methods
| Feature | Description |
|---------|-------------|
| **PDF Upload** | Text-based PDFs (best), scanned PDFs (OCR fallback) |
| **DOCX Upload** | Word documents with numbering, tables, bold preserved |
| **TXT Upload** | Plain text files, any encoding |
| **Multiple Files** | Select several files at once; questions merged |
| **Paste Questions** | Direct text input with auto-parsing |

### 2. Question Detection & Parsing
| Feature | Description |
|---------|-------------|
| **Multiple Numbering Styles** | `1.`, `2)`, `Q1`, `Q-2`, `Question 3`, `Exercise 1`, Roman numerals, letters (`a)`), brackets (`(1)`) |
| **Auto-Detection** | Tries each style, picks first that forms valid sequence (1,2,3...) |
| **Sub-List Protection** | Numbered lists inside questions (menus, steps) stay inside parent question |
| **Duplicate Handling** | Repeated numbers (two "2.") treated as new question only if previous has samples |
| **Missing Number Warnings** | Detects gaps (14→16) and duplicate question text |
| **Fallback Modes** | Bullets, task-verb lines when no numbering found |
| **Sample I/O Extraction** | Tables (Sample Input \| Expected Output), headings (`Sample Input:`), bare `Input:`/`Output:` |

### 3. Question Management (Step 1)
| Feature | Description |
|---------|-------------|
| **Editable Questions** | Each question in its own textarea with live editing |
| **Drag & Drop Reorder** | Drag handle (⋮⋮) to reorder; numbering auto-updates |
| **Add/Delete/Move** | +Before, +After, ↑Up, ↓Down, Delete per question |
| **Clear All** | Remove all questions at once |
| **Question Count Badge** | Shows total detected questions |

### 4. Assignment Details (Step 2)
| Feature | Description |
|---------|-------------|
| **Standard Fields** | Course Name, Full Name, Student ID, Division, Subject, Subject Code, Assignment Number |
| **Custom Details** | Add any extra fields (Semester, Batch, Faculty, College, etc.) |
| **Autofill from localStorage** | Name, ID, Division, Course remembered in browser |
| **Edit/Delete Custom** | Full CRUD for custom detail fields |

### 5. Document Options (Step 3)

#### Details Table (Top of Page 1)
- On/Off toggle
- Per-field visibility (7 standard + custom)
- Drag-to-reorder fields

#### Header
- Modes: Don't show / First page only / Every page
- Independent field selection & ordering
- Warning if same field in table + header

#### Footer
- Modes: Don't show / First page only / Every page
- Independent field selection & ordering
- Page numbers: optional checkbox

#### Question Format
- Sample Input & Expected Output: On/Off

#### Answer Format (per question)
- Code section: On/Off
- Output section: On/Off
- Custom answer sections: Add/rename/delete (e.g., Algorithm, Explanation)

### 6. Text Styling (Step 3 - Text Style Card)
| Category | Options |
|----------|---------|
| **Presets** | Classic (Times New Roman), Modern (Calibri, blue), Compact (Arial, small) |
| **Font** | 11 fonts: Times New Roman, Georgia, Cambria, Arial, Calibri, Verdana, Tahoma, Trebuchet MS, Courier New, Consolas, Lucida Console |
| **Size** | 8–32 pt, 0.5 pt steps |
| **Styles** | Bold, Italic, Underline (toggle buttons) |
| **Color** | Picker, 9 swatches, hex input |
| **Alignment** | Left, Center, Right, Justify (title & questions) |
| **Line Spacing** | Tight (1), Normal (1.15), Relaxed (1.5) |
| **Per-Part** | Title, Details, Labels, Questions, Sample Headings, Sample Text, Header/Footer |
| **Live Preview** | Real-time preview of all parts |
| **Reset** | Per-part reset, full reset to default |

### 7. Preview & Export (Step 4)
| Feature | Description |
|---------|-------------|
| **Preview Modal** | Word-style A4 pages with header/footer, page breaks |
| **Multi-Page** | 3 questions per page, automatic pagination |
| **Download Word** | `.docx` with tables, styling, blank Code/Output rows |
| **Download PDF** | `.pdf` with same layout, multi-page questions |
| **Print** | Opens print-ready PDF in new window |
| **Validation** | All steps validated before preview/download |

---

## Python / Jupyter Tools (`/jupyter-tools`)

### 1. Create Notebook
- Input: Question file (PDF/DOCX/TXT) + student details
- Output: `.ipynb` with:
  - Header Markdown cell (title, name, ID, subject, course, division, semester)
  - Per question: Markdown cell (bold statement, bullets, samples as code blocks) + empty Python code cell

### 2. Continue Notebook
- Input: Existing `.ipynb` + new teacher question file
- Compares questions (ignores samples/punctuation)
- Appends only new questions, numbering continues
- Preserves all old cells, code, outputs, images

### 3. Notebook → PDF
- Input: Completed `.ipynb`
- Output: PDF with:
  - Title + details table (auto-parses "BCA-SEM-5 DIV-3" format)
  - Questions: bold, bullets, sample boxes
  - Code cells: boxed, indentation kept, optional Python syntax highlighting
  - Outputs: text, errors (traceback), images (PNG/JPEG)
  - Footer: name | ID | Page x of y
- Options: Show/hide samples, enable/disable code highlighting

---

## Continue Assignment (`/continue-assignment`)

### Purpose
Append new questions to an **already completed** Word assignment without rebuilding it.

### Inputs
1. **Completed `.docx`** (must have `Q-1`, `Q-12`, `Question 12` labels)
2. **Teacher's latest question file** (PDF/DOCX/TXT)

### Process
1. Reads completed DOCX, finds last question number
2. Extracts existing question texts for comparison
3. Detects questions from teacher file
4. Compares (content + position) → identifies duplicates vs new
5. Appends only new questions to DOCX using same table layout
6. **Preserves**: old tables, code, outputs, images, formatting

### Output
- New `.docx` with `-continued` suffix
- Original file unchanged

---

## Saved Details (Cross-Feature)
- **Stored in**: `localStorage` (key: `assignment-generator-profile`)
- **Fields**: name, ID, division, course, semester
- **Shared by**: Home page generator + Jupyter tools
- **Cleared via**: "Clear saved details" button on Jupyter page

---

## Contact / Reporting
- **About page contact form**: Topic dropdown, name, mobile, email, message (all required)
- **Send to Email**: Opens mailto: with prefilled message
- **Send to WhatsApp**: Opens WhatsApp with prefilled message
- **Report File Format**: Appears when detection confidence low; pre-fills contact form with file details

---

## Accessibility & UX
- **Keyboard Navigation**: All interactive elements focusable
- **ARIA Labels**: Drag handles, icon buttons, form fields
- **Error Scrolling**: Validation errors scroll to problematic field
- **Browser Back/Forward**: Wizard steps in URL hash
- **Responsive**: Mobile-first, works on all screen sizes
- **Dark Mode**: Not implemented (light theme only)

---

## Developer Features
- **CLI Parser Test**: `npm run test:parser -- file.pdf` (shows count, warnings)
- **Verbose Output**: `SHOW=1 npm run test:parser -- file.pdf` (shows each question)
- **Oxlint**: Fast linting configured
- **ES Modules**: Full ESM codebase