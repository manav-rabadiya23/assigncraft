# AssignCraft – Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Removed
- **Admin panel** (login, dashboard, format manager, error logs, settings), its server login (`api/`), the
  `admin:setup` script, the toast system and the helper files only it used. It will be added back later
  from a backup. The site has no `/admin` pages and no admin link; old `/admin/...` addresses go to the home page.
- Error-log capture (it only fed the admin panel). Errors are still written to the browser console.

### Added
- Duplicate questions are skipped when the same text is pasted or the same file is uploaded again
  (`utils/questionDedupe.js`), with a message saying how many were skipped.
- The question list is kept for the browser tab, so a refresh or a visit to another page no longer loses it
  (`utils/draftStorage.js`, `sessionStorage` only; cleared when the tab closes or on "Clear all").
- "Skip to main content" link; Esc closes the mobile menu; the "Check your assignment" popup now moves focus into
  itself, traps Tab and restores focus when closed.
- A warning when the PDF cannot draw some characters (Hindi, Gujarati, Arabic, Japanese, emoji, many symbols);
  the Word file keeps every character (`utils/pdfCharacters.js`).
- Unit tests for the question parser, duplicate handling, draft storage, PDF character warning and SEO tags.

### Fixed
- Every inner page had two `canonical` tags and duplicate `description`, `og:*` and `robots` tags; each page now has one.
- Continue Assignment page now has its own title, description and canonical URL.
- The home page title showed a literal `\u2013`.
- Colour contrast on the Features, Why AssignCraft and About pages and the question Delete button.
- Two page banners (site header + page intro) are now one; the page intro is a labelled section.
- Unnamed form controls (question boxes, "show detail" checkboxes, the add-section box, the Jupyter detail fields).
- Jupyter Tools loads its PDF library only when a notebook is converted; the step bar is no longer hidden under
  the sticky header when scrolled to.
- Service worker no longer pre-downloads libraries the app never uses; `vercel.json` has security headers and a
  single-page-app fallback; `.gitignore` ignores `.env` files; npm advisories reduced from 11 to 4 (build-time only).

## [Audit & Cleanup]

### Removed
- Duplicate documentation: `docs/SUPPORTED_FORMATS_NORMAL.md`
- Backup file: `src/pages/ContinueAssignmentPage-new-backup.jsx`
- Debug scripts: `scripts/rows-debug.mjs`, `scripts/dump-pdf.mjs`, `scripts/xpos.mjs`

### Fixed
- **Lint warnings resolved**:
  - Control character regex in `pdfText.js`, `notebookPdf.js` (both versions)
  - React Hook exhaustive-deps in `HomePage.jsx`, `JupyterToolsPage.jsx`, `SEO.jsx`
  - Unused function `removeExistingSeoElements` in `SEO.jsx`
  - Unused parameter `channel` in `ContactSection.jsx`
- **SEO component**: Fixed useMemo/useEffect dependencies for breadcrumbs and schema

### Documentation Created
- `docs/PROJECT_OVERVIEW.md` - Project summary
- `docs/PROJECT_STRUCTURE.md` - Complete file/directory structure
- `docs/FEATURES.md` - Comprehensive feature list
- `docs/INSTALLATION.md` - Setup, deployment, configuration
- `docs/ARCHITECTURE.md` - Technical architecture, data flows, patterns
- `docs/QUESTION_DETECTION.md` - Detection system deep dive
- `docs/QUESTION_FORMATS.md` - All supported formats with examples
- `docs/API_DOCUMENTATION.md` - Internal API reference
- `docs/TROUBLESHOOTING.md` - Common issues & solutions
- `docs/PERFORMANCE.md` - Performance analysis & optimization guide
- `docs/CHANGELOG.md` - This file

---

## [0.0.0] - Initial Release (Pre-Audit)

### Core Features
- **Question Detection**: Multi-format parser (numbered, Q-labels, brackets, Roman, letters)
- **File Support**: PDF (text + OCR), DOCX, TXT, pasted text
- **Sample I/O Extraction**: Tables, headings, multiple header formats
- **Assignment Wizard**: 4-step flow (Questions → Details → Layout → Preview)
- **Document Generation**: Word (.docx) and PDF export
- **Text Styling**: Fonts, sizes, colors, presets, live preview
- **Details Management**: Table, header, footer with independent field lists
- **Custom Fields**: Add custom detail fields and answer sections
- **Auto-save**: localStorage for profile and text style

### Python/Jupyter Tools
- **Create Notebook**: PDF/DOCX/TXT → `.ipynb` (Markdown + code cells)
- **Continue Notebook**: Append questions to existing `.ipynb`
- **Notebook → PDF**: Export with syntax highlighting, outputs, images
- **Continue Assignment**: Append questions to completed `.docx`

### Technical
- React 19 + Vite 8 + Tailwind CSS 4
- React Router 7 with lazy-loaded routes
- Oxlint for fast linting
- All processing client-side (no backend)
- PDF.js + tesseract.js for PDF/OCR
- mammoth for DOCX
- jsPDF + docx libraries for generation

---

## Version History Format

```
## [Version] - YYYY-MM-DD

### Added
- New features

### Changed
- Changes to existing functionality

### Deprecated
- Soon-to-be removed features

### Removed
- Removed features

### Fixed
- Bug fixes

### Security
- Vulnerability fixes
```

---

## Release Notes Template

### Version X.Y.Z - YYYY-MM-DD

**Highlights:**
- Major feature or improvement

**Details:**

#### Added
- Feature description

#### Changed
- Change description

#### Fixed
- Bug fix description

**Migration Guide** (if breaking changes):
- Step 1
- Step 2

---

## Contributors

- **Manav Rabadiya** - Creator & Main Developer
- **DEVLOKS** - Presentation & Deployment

---

## Links

- **Repository**: [GitHub](https://github.com/...)
- **Live Demo**: [AssignCraft](https://assigncraft.vercel.app)
- **Portfolio**: [Manav Rabadiya](https://rabadiya-manav.vercel.app)
- **DEVLOKS**: [devlok-team.vercel.app](https://devlok-team.vercel.app)