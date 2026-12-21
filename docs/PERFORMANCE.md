# AssignCraft – Performance Analysis & Optimization

## Current Performance Baseline

> **Note**: These metrics are from code analysis. Actual Lighthouse/PageSpeed testing should be run for accurate measurements.

### Bundle Size (Production Build)

| Chunk | Size | Gzipped | Notes |
|-------|------|---------|-------|
| `index-*.js` (Main) | 2,138 KB | 623 KB | Core app + all utils |
| `pdf.worker.min-*.mjs` | 1,262 KB | ~400 KB | pdf.js worker (cached) |
| `JupyterToolsPage-*.js` | 41 KB | 12 KB | Lazy-loaded |
| `ContinueAssignmentPage-*.js` | 18 KB | 6 KB | Lazy-loaded |
| `index-*.css` | 74 KB | 12 KB | Tailwind + component styles |
| `html2canvas-*.js` | 200 KB | 47 KB | Used in notebook PDF? |

**Total Initial Load**: ~2.1 MB JS + 74 KB CSS (gzipped: ~635 KB + 12 KB)

### Heavy Dependencies

| Package | Size | Purpose | Optimization |
|---------|------|---------|--------------|
| `pdfjs-dist` | 1.2 MB (worker) | PDF text extraction | Worker lazy-loaded |
| `tesseract.js` | ~10 MB WASM | OCR for scanned PDFs | Downloaded on demand |
| `docx` | ~200 KB | Word generation | Tree-shakeable |
| `jspdf` | ~150 KB | PDF generation | Tree-shakeable |
| `mammoth` | ~100 KB | DOCX reading | Tree-shakeable |
| `jszip` | ~50 KB | DOCX manipulation | Tree-shakeable |
| `file-saver` | ~5 KB | File downloads | Minimal |
| `lucide-react` | ~50 KB | Icons | Tree-shakeable |
| `react-icons` | ~50 KB | Icons (FA) | Tree-shakeable |

---

## Performance Issues Identified (Code Analysis)

### 1. Large Main Bundle (2.1 MB)
**Issue**: All utilities bundled in main chunk.
**Impact**: Slow initial load, especially on mobile/3G.

**Optimizations Applied**:
- ✅ Python pages lazy-loaded (`React.lazy`)
- ✅ pdf.js worker separate chunk
- ❌ Heavy utils (`pdfExtractor`, `wordGenerator`, `pdfGenerator`, `tesseract`) in main bundle

**Recommended**:
```javascript
// Dynamic import for heavy utilities
const pdfExtractor = await import('./utils/pdfExtractor');
const wordGenerator = await import('./utils/wordGenerator');
const pdfGenerator = await import('./utils/pdfGenerator');
```

### 2. No Code Splitting for Utilities
**Issue**: `questionParser`, `pdfLayout`, `docxExtractor`, etc. all in main bundle.

**Fix**: Move to separate chunks loaded on demand:
- File upload → load `pdfExtractor`/`docxExtractor`
- Generate Word → load `wordGenerator`
- Generate PDF → load `pdfGenerator`
- OCR → load `tesseract.js` (already on-demand via pdfExtractor)

### 3. Large Components
| Component | Lines | Issue |
|-----------|-------|-------|
| `HomePage.jsx` | 1,257 | All wizard logic in one component |
| `JupyterToolsPage.jsx` | 1,120 | Three tools in one page |
| `DocumentOptions.jsx` | 533 | Complex form |

**Recommended**: Split into smaller components, lazy-load sub-sections.

### 4. PDF Extraction Performance
**Current**: Processes all pages sequentially in main thread.
**Optimization**: 
- pdf.js uses Web Worker (good)
- Layout analysis (`pdfLayout.js`) runs in main thread
- Could move to Worker for large PDFs

### 5. OCR (tesseract.js)
**Current**: Downloads ~10 MB WASM on first scanned PDF.
**Optimization**:
- Preload WASM on idle (if user likely to upload scanned PDF)
- Show progress during download
- Cache in IndexedDB (tesseract supports this)

### 6. No Image Optimization
**Issue**: Hero images, logos not optimized.
**Assets**:
- `hero.png` - unknown size
- `assigncraft-logo.png` - unknown size
- `manav-rabadiya.jpeg` - unknown size

**Recommended**: 
- WebP/AVIF formats
- Responsive images with `srcset`
- Proper sizing

### 7. No Caching Headers (Static Host Depends)
**Issue**: Depends on deployment platform.
**Recommended**: 
- `Cache-Control: public, max-age=31536000, immutable` for hashed assets
- `Cache-Control: no-cache` for `index.html`

### 8. No Preloading/Critical CSS
**Issue**: Tailwind CSS inlined, no critical CSS extraction.
**Impact**: Flash of unstyled content possible.

---

## Core Web Vitals Analysis (Projected)

### LCP (Largest Contentful Paint)
**Current**: Hero section with `hero.png` + gradient background.
**Projected**: 
- Good: < 2.5s (with optimized hero image)
- Needs: Optimized hero image, preload critical assets

### INP (Interaction to Next Paint)
**Current**: 
- File upload → processing (async, shows progress)
- Question editing → immediate (textarea)
- Wizard navigation → hash change + scroll
**Projected**: Good (< 200ms) for most interactions
**Risk**: PDF processing blocks main thread during extraction

### CLS (Cumulative Layout Shift)
**Current**: 
- Hero has fixed dimensions
- Wizard steps toggle visibility (no layout shift)
- Preview modal fixed position
**Projected**: Good (< 0.1)

### FCP (First Contentful Paint)
**Projected**: Depends on bundle load time (~600KB gzipped JS)

### TBT (Total Blocking Time)
**Risk**: 
- PDF extraction on main thread (layout analysis)
- Large PDFs could block > 50ms
- Question parsing on large files

### Speed Index
**Projected**: Hero renders quickly, wizard loads after JS

---

## Optimization Recommendations

### High Impact (Do First)

1. **Dynamic Import Heavy Utilities**
```javascript
// HomePage.jsx - only load when needed
const handleFileUpload = async () => {
  const { readQuestionFile } = await import('./utils/questionFileReader');
  // ...
};

const downloadWord = async () => {
  const { generateWordAssignment } = await import('./utils/wordGenerator');
  // ...
};

const downloadPdf = async () => {
  const { downloadAssignmentPdf } = await import('./utils/pdfGenerator');
  // ...
};
```

2. **Split HomePage into Step Components**
```javascript
// Lazy load each wizard step
const Step1Questions = lazy(() => import('./components/steps/Step1Questions'));
const Step2Details = lazy(() => import('./components/steps/Step2Details'));
const Step3Layout = lazy(() => import('./components/steps/Step3Layout'));
const Step4Preview = lazy(() => import('./components/steps/Step4Preview'));
```

3. **Optimize Hero Image**
- Convert `hero.png` to WebP
- Add `preload` link in `index.html`
- Use appropriate dimensions

### Medium Impact

4. **Move pdfLayout to Web Worker**
```javascript
// pdfLayoutWorker.js
self.onmessage = (e) => {
  const result = layoutPages(e.data);
  self.postMessage(result);
};
```

5. **Preload tesseract WASM**
```javascript
// On idle, if user might upload scanned PDF
if ('requestIdleCallback' in window) {
  requestIdleCallback(() => {
    import('tesseract.js').then(({ createWorker }) => {
      // Preload worker
    });
  });
}
```

6. **Image Optimization**
- Convert all PNG/JPG to WebP
- Add `loading="lazy"` for below-fold images
- Use `srcset` for responsive logos

### Low Impact / Nice to Have

7. **Critical CSS Extraction**
- Extract above-fold CSS
- Inline in `index.html`
- Load rest async

8. **Service Worker for Offline**
- Cache static assets
- Enable offline usage (limited - needs file processing)

9. **Bundle Analysis**
```bash
npm run build
# Analyze with rollup-plugin-visualizer or vite-bundle-analyzer
```

10. **Reduce Icon Bundle**
- Use single icon library (lucide-react OR react-icons)
- Tree-shake unused icons

---

## Lighthouse Testing Procedure

### Before Optimization
```bash
# 1. Build production
npm run build

# 2. Serve locally
npx serve dist -p 3000

# 3. Run Lighthouse (Chrome DevTools)
# - Mobile simulation
# - 3G throttling
# - Clear storage
```

### Key Metrics to Track
| Metric | Target | Current (Est.) |
|--------|--------|----------------|
| Performance | > 90 | ~60-70 |
| Accessibility | > 95 | ~90+ |
| Best Practices | > 90 | ~80+ |
| SEO | > 90 | ~90+ |
| LCP | < 2.5s | Unknown |
| INP | < 200ms | Unknown |
| CLS | < 0.1 | Good |

### Comparison Table (After Optimization)

| Metric | Before | After | Change |
|--------|--------|-------|--------|
| Performance Score | | | |
| LCP | | | |
| INP | | | |
| CLS | | | |
| TBT | | | |
| Bundle Size (gz) | 635 KB | | |
| Main Thread Blocking | | | |

---

## Accessibility & SEO (Code Analysis)

### Accessibility
✅ Semantic HTML (header, main, section, nav)
✅ ARIA labels on icon buttons
✅ Focus management (wizard navigation, error scroll)
✅ Color contrast (Tailwind defaults)
✅ Keyboard navigation (drag handles, form fields)
⚠️ Missing: `alt` text on some decorative images
⚠️ Missing: Heading hierarchy validation
⚠️ Missing: Live region for progress messages

### SEO
✅ Meta tags via `SEO.jsx` (title, description, OG, Twitter)
✅ JSON-LD schema (WebPage, BreadcrumbList, Person, Organization)
✅ Canonical URLs
✅ Sitemap.xml in public/
✅ Robots.txt in public/
⚠️ Missing: Structured data for FAQ/HowTo
⚠️ Missing: Multi-language support

---

## Testing Checklist

- [ ] Run Lighthouse on production build
- [ ] Test on mobile (Chrome DevTools device toolbar)
- [ ] Test on slow 3G throttling
- [ ] Verify all lazy-loaded routes work
- [ ] Check PDF/Word generation still works after dynamic imports
- [ ] Verify OCR still triggers correctly
- [ ] Test with large PDF (50+ pages)
- [ ] Verify no console errors
- [ ] Test keyboard navigation full flow
- [ ] Verify screen reader compatibility