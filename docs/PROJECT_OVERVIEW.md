# AssignCraft – Project Overview

## What is AssignCraft?

AssignCraft is a web-based assignment generator developed by **Manav Rabadiya** that helps students convert teacher-provided question files (PDF, DOCX, TXT) into professionally formatted assignment documents (Word `.docx` and PDF). It also includes specialized tools for Python programming assignments using Jupyter Notebooks.

## Main Purpose

Reduce the repetitive manual work involved in preparing assignment documents:
- Copying questions from teacher files
- Formatting documents with consistent structure
- Managing student details, headers, footers, page numbers
- Creating code/output sections for programming assignments

## Key Features

### 1. Question Processing
- **File Upload**: PDF (text + scanned with OCR), DOCX, TXT
- **Multiple Files**: Upload several files at once, questions merged into one list
- **Paste Questions**: Direct text input with automatic parsing
- **Question Detection**: Identifies questions from various numbering styles (1., Q1, Exercise 1, Roman numerals, letters, brackets)
- **Smart Parsing**: Keeps sub-lists inside questions (menus, steps) from being split into separate questions
- **Sample Input/Output**: Extracts and formats sample tables and sections

### 2. Assignment Builder (4-Step Wizard)
- **Step 1 - Questions**: Upload/paste, review, edit, reorder, add/delete questions
- **Step 2 - Details**: Student info (name, ID, division, course, subject, assignment number) + custom fields
- **Step 3 - Layout & Style**: Details table, header/footer, code/output sections, text styling (fonts, sizes, colors)
- **Step 4 - Preview & Download**: Review complete assignment, download Word/PDF, print

### 3. Document Customization
- **Details Table**: Independent field selection and ordering
- **Header & Footer**: Three modes (none, first page, every page) with independent field lists
- **Page Numbers**: Optional, shown in footer
- **Answer Sections**: Code, Output, and custom blank sections per question
- **Sample Input/Output**: Toggle visibility

### 4. Text Styling (Live Preview)
- **Presets**: Classic (Times New Roman), Modern (Calibri), Compact (Arial)
- **Per-Part Styling**: Title, details, labels, questions, samples, header/footer
- **Font Options**: 11 fonts across serif, sans-serif, monospace
- **Size**: 8-32pt with half-point precision
- **Styles**: Bold, Italic, Underline
- **Color**: Picker + 9 swatches + hex input
- **Alignment**: Left, Center, Right, Justify
- **Line Spacing**: Tight, Normal, Relaxed

### 5. Python/Jupyter Tools
- **Create Notebook**: PDF/DOCX/TXT → `.ipynb` (Markdown + code cells)
- **Continue Notebook**: Append new questions to existing `.ipynb`
- **Notebook to PDF**: Completed `.ipynb` → PDF with syntax highlighting, outputs, images
- **Continue Assignment**: Append new questions to existing `.docx` (preserves old content)

### 6. Saved Details (Autofill)
- Name, ID, division, course saved in browser `localStorage`
- Shared between main generator and Jupyter tools
- "Clear saved details" option on Jupyter page

## Technologies Used

| Category | Technology |
|----------|------------|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| PDF Generation | jsPDF 4 |
| Word Generation | docx 9 |
| PDF Reading | pdfjs-dist 6 + OCR (tesseract.js 7) |
| DOCX Reading | mammoth 1 |
| Icons | Lucide React + React Icons |
| File Download | file-saver 2 |
| ZIP Handling | JSZip 3 |
| Linting | oxlint |

## Project Structure

```
assignment-generator/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Main pages (Home, About, Features, etc.)
│   ├── python/           # Python/Jupyter specific tools
│   │   ├── pages/        # ContinueAssignmentPage, JupyterToolsPage
│   │   ├── utils/        # Jupyter generators, notebook PDF
│   │   └── parserConfig.js  # Course-specific parser settings
│   ├── utils/            # Core utilities
│   │   ├── questionParser.js      # Question detection logic
│   │   ├── questionFormat.js      # Question text format helpers
│   │   ├── pdfExtractor.js        # PDF text extraction + OCR
│   │   ├── pdfLayout.js           # PDF layout analysis
│   │   ├── docxExtractor.js       # DOCX to structured text
│   │   ├── wordGenerator.js       # DOCX generation
│   │   ├── pdfGenerator.js        # PDF generation
│   │   ├── textStyles.js          # Text styling system
│   │   ├── documentFields.js      # Header/footer/table field logic
│   │   ├── profileStorage.js      # localStorage profile management
│   │   └── ... (other utilities)
│   ├── constants/        # Default values, contact info
│   └── assets/           # Static assets
├── public/               # Public assets (favicon, logos, manifest)
├── docs/                 # Documentation
├── scripts/              # Development scripts
└── dist/                 # Production build output
```

## Target Users

- **Students** (especially BCA/CS) preparing programming assignments
- **Teachers** who want to provide structured question files
- **Anyone** needing to convert question lists to formatted documents

## Deployment

- Static site (Vite build output in `dist/`)
- Deployable to Vercel, Netlify, GitHub Pages, any static host
- No backend required - all processing happens in the browser
- Environment variables for contact info (`VITE_CONTACT_WHATSAPP`, `VITE_CONTACT_EMAIL`)