# AssignCraft – Installation & Setup

## Prerequisites

- **Node.js** 18+ (recommended: 20+ LTS)
- **npm** 9+ (comes with Node.js)
- Modern browser (Chrome, Firefox, Safari, Edge)

## Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd assignment-generator

# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:5173 (or shown port)
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run oxlint on source files |
| `npm run test:parser -- <file.pdf>` | Test question parser on a file |
| `SHOW=1 npm run test:parser -- <file.pdf>` | Verbose parser output |

## Environment Variables

Create `.env` file in project root (optional):

```env
# Contact form - used on About page
VITE_CONTACT_WHATSAPP=919876543210
VITE_CONTACT_EMAIL=your@email.com
```

> **Note**: If not set, falls back to values in `src/constants/contact.js`. The phone display number (`OWNER_PHONE_DISPLAY`) must be set there directly.

## Production Deployment

### Build
```bash
npm run build
```
Output: `dist/` folder with static assets.

### Deploy to Vercel (Recommended)
```bash
npm i -g vercel
vercel --prod
```
Or connect GitHub repo to Vercel dashboard.

### Deploy to Netlify
```bash
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy to GitHub Pages
```bash
# Add to package.json scripts:
# "deploy": "gh-pages -d dist"
npm run build && npm run deploy
```

### Any Static Host
Upload `dist/` contents to:
- Firebase Hosting
- AWS S3 + CloudFront
- Azure Static Web Apps
- Surge.sh
- Render Static Sites

## Configuration

### Contact Details (Required for Contact Form)
Edit `src/constants/contact.js`:

```javascript
const OWNER_WHATSAPP = "919876543210";      // Your WhatsApp (country code + digits)
const OWNER_EMAIL = "your@email.com";        // Your email
export const OWNER_PHONE_DISPLAY = "+91 98765 43210";  // Display format
```

### Site URLs
Edit `src/constants/defaults.js`:

```javascript
export const PORTFOLIO_URL = "https://your-portfolio.com";
export const DEVLOKS_URL = "https://your-company.com";
```

### Add New Course Parser Config
Create `src/python/parserConfig.js` or new file in `src/<course>/parserConfig.js`:

```javascript
export const COURSE_PARSER_CONFIG = {
  ignoredHeadings: ["Section Title 1", "Section Title 2"],
  ignoredPatterns: [/^Department Header$/i, /^Page \d+$/],
};
```

Then import and pass to `detectQuestions(text, COURSE_PARSER_CONFIG)`.

## Browser Requirements

| Feature | Minimum |
|---------|---------|
| ES Modules | Chrome 61+, Firefox 60+, Safari 11+, Edge 79+ |
| Web Workers | All modern browsers |
| OffscreenCanvas | Chrome 69+, Firefox 105+, Safari 16.4+ |
| File System Access API | Chrome 86+, Edge 86+ (optional, fallback works) |

**OCR (tesseract.js)** requires:
- WebAssembly support
- ~10-15 MB WASM download on first scanned PDF

## Troubleshooting Installation

### `npm install` fails
```bash
# Clear cache and retry
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Port 5173 already in use
```bash
# Vite will auto-pick next port, or specify:
npm run dev -- --port 3000
```

### Build fails with memory error
```bash
# Increase Node memory
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### PDF Worker not loading
Ensure `public/` assets are copied. Vite handles this via `public/` folder.

## Development Tips

### Hot Module Replacement
- Enabled by default in `npm run dev`
- React Fast Refresh preserves component state

### Testing Parser Changes
```bash
# Quick test on a PDF
npm run test:parser -- path/to/questions.pdf

# See every parsed question
SHOW=1 npm run test:parser -- path/to/questions.pdf
```

### Adding Dependencies
```bash
npm add <package>           # Production
npm add -D <package>        # Dev dependency
```

### Updating Dependencies
```bash
npm outdated                # Check outdated
npm update                  # Update within semver
npm add <package>@latest    # Major updates (test carefully!)
```

## Project Structure for Developers

```
assignment-generator/
├── src/
│   ├── main.jsx           # Entry point
│   ├── App.jsx            # Routes + providers
│   ├── pages/             # Route components
│   ├── components/        # Reusable UI
│   ├── utils/             # Core logic (parsers, generators)
│   ├── python/            # Python/Jupyter tools
│   └── constants/         # Config
├── public/                # Static assets
├── docs/                  # Documentation
├── scripts/               # Dev scripts
├── dist/                  # Build output (gitignored)
└── node_modules/          # Dependencies (gitignored)
```

## License

MIT License - see LICENSE file (if present) or package.json.