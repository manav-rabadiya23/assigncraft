# AssignCraft – Project Structure

## Root Directory

```
assignment-generator/
├── public/                 # Static assets served directly
├── src/                    # Source code (browser app)
├── docs/                   # Documentation
├── scripts/                # Development/helper scripts
├── dist/                   # Production build (generated)
├── node_modules/           # Dependencies (generated)
├── package.json            # Project config & dependencies
├── package-lock.json       # Lock file
├── vite.config.js          # Vite configuration
├── index.html              # Entry HTML
└── README.md               # Project readme
```

## Source Code (`src/`)

```
src/
├── main.jsx                # React app entry point
├── App.jsx                 # Root component with routing
├── App.css                 # Global app styles
├── index.css               # Tailwind imports + global styles
├── assets/                 # Images, icons used in components
│   ├── hero.png
│   ├── react.svg
│   └── vite.svg
│
├── components/             # Reusable UI components
│   ├── Header.jsx              # Navigation bar (desktop + mobile)
│   ├── SiteFooter.jsx          # Footer with developer info
│   ├── SEO.jsx                 # Meta tags, Open Graph, JSON-LD
│   ├── MessageBanner.jsx       # Success / warning / error message banner
│   ├── ScrollToTop.jsx         # Scroll restoration on route change
│   ├── VerificationPopup.jsx   # "Check your assignment" reminder shown on every page load (focus-trapped dialog)
│   ├── SkipLink.jsx            # "Skip to main content" link for keyboard users
│   │
│   ├── UploadSection.jsx       # File upload + paste questions (Step 1)
│   ├── QuestionsSection.jsx    # Question list with editing (Step 1)
│   ├── AssignmentDetailsSection.jsx  # Student details form (Step 2)
│   ├── DocumentOptions.jsx       # Layout options (Step 3)
│   ├── TextStyleSection.jsx      # Font/style editor (Step 3)
│   ├── PreviewModal.jsx          # Assignment preview (Step 4)
│   ├── WizardNav.jsx             # Step indicator + Back/Next buttons
│   ├── WizardSummary.jsx         # Recap on preview step
│   ├── FormInput.jsx             # Reusable form input
│   ├── ContactSection.jsx        # Contact form (About page)
│   └── ...
│
├── pages/                  # Page components (routes)
│   ├── HomePage.jsx              # Main 4-step wizard
│   ├── HowItWorksPage.jsx        # 8-step workflow explanation
│   ├── WhyAssignCraftPage.jsx    # Benefits & comparison
│   ├── FeaturesPage.jsx          # Detailed feature list
│   ├── AboutPage.jsx             # Developer info + contact
│   └── (Python pages in src/python/pages/)
│
├── python/                 # Python/Jupyter specific functionality
│   ├── pages/
│   │   ├── ContinueAssignmentPage.jsx    # Append to existing .docx
│   │   └── JupyterToolsPage.jsx          # Create/continue notebooks, notebook→PDF
│   ├── utils/
│   │   ├── continueAssignmentGenerator.js  # Append questions to DOCX
│   │   ├── jupyterNotebook.js              # Create/continue .ipynb
│   │   └── notebookPdf.js                  # Notebook → PDF with syntax highlight
│   ├── parserConfig.js       # Course-specific parser settings (Python)
│   └── constants.js          # Python-specific defaults
│
├── utils/                  # Core shared utilities
│   ├── questionParser.js         # MAIN: Question detection from text
│   ├── questionFormat.js         # Question text format (parse/format blocks)
│   ├── questionFileReader.js     # Unified file reading (PDF/DOCX/TXT)
│   ├── pdfExtractor.js           # PDF text extraction (pdf.js + OCR)
│   ├── pdfLayout.js              # PDF layout analysis (tables, headers)
│   ├── docxExtractor.js          # DOCX → structured text (mammoth)
│   ├── textFileExtractor.js      # TXT file reading
│   ├── pastedQuestions.js        # Paste box parsing
│   ├── questionDedupe.js         # Skips questions that are already in the list (paste / upload)
│   ├── draftStorage.js           # Keeps the question list in sessionStorage across a refresh
│   ├── fileErrors.js             # Friendly messages for unreadable / protected / oversized files
│   ├── questionFileConstants.js  # Supported file types and per-type size limits
│   ├── wordGenerator.js          # DOCX generation (docx library)
│   ├── pdfGenerator.js           # PDF generation (jsPDF)
│   ├── textStyles.js             # Text styling system (fonts, presets)
│   ├── documentFields.js         # Header/footer/table field logic
│   ├── profileStorage.js         # localStorage profile management
│   ├── fileName.js               # Assignment filename generation
│   ├── sampleHeaders.js          # Sample input/output header detection
│   ├── pdfText.js                # PDF-safe character mapping
│   ├── pdfCharacters.js          # Warns when the PDF cannot draw some characters (Word keeps them)
│   ├── textUtils.js              # Line normalization
│   ├── focusTarget.js            # Focus + highlight helper
│   ├── openLink.js               # Email/WhatsApp link opening
│   ├── contactMessage.js         # Contact form message builder
│   └── ...
│
│   (Tests sit next to the code: *.test.js / *.test.jsx — run with `npm test`)
│
├── constants/              # Configuration constants
│   ├── defaults.js           # Empty details, default document options
│   └── contact.js            # Contact info (WhatsApp, email, phone)
│
└── assets/                 # Component-used assets
    ├── hero.png
    ├── react.svg
    └── vite.svg
```

## Public Assets (`public/`)

```
public/
├── favicon.png
├── icon-192.png
├── icon-512.png
├── assigncraft-logo.png
├── manav-rabadiya.webp
├── manifest.webmanifest
├── robots.txt
└── sitemap.xml
```

## Documentation (`docs/`)

```
docs/
├── PROJECT_OVERVIEW.md       # This file's parent - project summary
├── PROJECT_STRUCTURE.md      # This file
├── FEATURES.md               # Feature list
├── INSTALLATION.md           # Setup & run instructions
├── ARCHITECTURE.md           # Technical architecture
├── QUESTION_DETECTION.md     # How question detection works
├── QUESTION_FORMATS.md       # Supported question formats
├── API_DOCUMENTATION.md      # Internal API reference
├── TROUBLESHOOTING.md        # Common issues & fixes
├── PERFORMANCE.md            # Performance analysis & optimization
├── CHANGELOG.md              # Version history
├── SUPPORTED_FORMATS.md      # User-facing format guide
└── SUPPORTED_FORMATS_PYTHON.md  # Python tools format guide
```

## Key Data Flows

### Main Assignment Generator (HomePage)

```
User uploads files/pastes text
        ↓
questionFileReader.readQuestionFile()  →  extracts text (PDF/DOCX/TXT)
        ↓
questionParser.detectQuestions(text)   →  detects questions, returns array
        ↓
QuestionsSection (editable textareas)
        ↓
User fills details (AssignmentDetailsSection)
        ↓
User configures layout (DocumentOptions) + style (TextStyleSection)
        ↓
PreviewModal shows rendered preview
        ↓
wordGenerator.generateWordAssignment()  OR  pdfGenerator.createAssignmentPdf()
        ↓
file-saver saves .docx / .pdf
```

### Python Tools (JupyterToolsPage)

```
Create Notebook:
  Teacher file → detectQuestions → cleanNotebookQuestion
  → createPythonNotebook(questions, details) → downloadNotebook()

Continue Notebook:
  Old .ipynb → readNotebookFile() → inspectNotebook()
  Teacher file → detectQuestions → compareTeacherQuestionsWithNotebook()
  → continuePythonNotebook() → downloadNotebook()

Notebook → PDF:
  .ipynb → readNotebookFile() → generateNotebookPdf() → pdf.save()
```

### Continue Assignment (ContinueAssignmentPage)

```
Completed .docx → inspectCompletedAssignment() → lastQuestionNumber, existingQuestions
Teacher file → detectQuestions → compareTeacherQuestionsWithCompletedAssignment()
→ newQuestions → generateContinuedAssignment() → saves new .docx
```

## Component Communication Patterns

### State Management
- **Local component state** (`useState`) for form inputs, UI toggles
- **Props drilling** from HomePage down to sections (explicit, traceable)
- **localStorage** via `profileStorage.js` for persisted details
- **URL hash** (`#step-1` to `#step-4`) for wizard step persistence

### Wizard Navigation (HomePage)
```
Hash in URL (#step-2) → stepFromHash() → step state
    ↓
goToStep(target) validates intermediate steps via stepValidators
    ↓
navigate({ hash: `#step-${target}` }) updates URL
    ↓
useEffect watches step → scrolls to stepper
```

### Shared Utilities
- `questionParser.detectQuestions()` used by HomePage, JupyterToolsPage, ContinueAssignmentPage
- `questionFormat` functions used by parsers, generators, preview
- `textStyles` used by Word generator, PDF generator, Preview, TextStyleSection
- `documentFields` used by Word generator, PDF generator, Preview

## Build Output (`dist/`)

```
dist/
├── index.html
├── assets/
│   ├── index-*.js          # Main bundle (~2.1 MB gzipped: 623 KB)
│   ├── index-*.css         # Styles (~74 KB gzipped: 12 KB)
│   ├── ContinueAssignmentPage-*.js  # Lazy-loaded
│   ├── JupyterToolsPage-*.js        # Lazy-loaded
│   ├── pdf.worker.min-*.mjs         # pdf.js worker
│   └── ...
├── favicon.png
├── icon-192.png
├── icon-512.png
├── assigncraft-logo.png
├── manav-rabadiya.webp
├── manifest.webmanifest
├── robots.txt
└── sitemap.xml
```

## Lazy-Loaded Routes

```jsx
// App.jsx
const ContinueAssignmentPage = lazy(
  () => import("./python/pages/ContinueAssignmentPage")
);
const JupyterToolsPage = lazy(() => import("./python/pages/JupyterToolsPage"));
```

These create separate chunks loaded only when visiting those routes.

## Entry Points

| File | Purpose |
|------|---------|
| `main.jsx` | React root render |
| `App.jsx` | Routing + providers |
| `vite.config.js` | Build config (React, Tailwind) |
| `scripts/test-parser.mjs` | CLI parser testing |

## Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Dependencies, scripts |
| `vite.config.js` | Vite plugins (React, Tailwind) |
| `tailwind.config.js` | Not present - using Tailwind v4 CSS-first |
| `.gitignore` | Standard Node/React ignores |