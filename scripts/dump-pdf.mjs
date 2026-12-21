// Reads a PDF (or TXT) from disk and returns the same text the browser extractor
// (src/utils/pdfExtractor.js) would produce, so the parser can be tested from the
// command line:  npm run test:parser -- path/to/questions.pdf
// Scanned PDFs are not OCR'd here; use the website for those.
import { readFile } from "node:fs/promises";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { layoutPages, markBoldItems } from "../src/utils/pdfLayout.js";

export async function dump(path) {
  if (/\.txt$/i.test(path)) return readFile(path, "utf8");

  const data = new Uint8Array(await readFile(path));
  const task = pdfjsLib.getDocument({ data, useSystemFonts: true, verbosity: 0 });
  const pdf = await task.promise;
  const pagesOfItems = [];

  try {
    for (let n = 1; n <= pdf.numPages; n += 1) {
      const page = await pdf.getPage(n);
      let items = (await page.getTextContent()).items;
      try {
        await page.getOperatorList();
        items = markBoldItems(items, (name) => (page.commonObjs.has(name) ? page.commonObjs.get(name) : null));
      } catch {
        /* bold detection is optional */
      }
      pagesOfItems.push(items);
    }
  } finally {
    await task.destroy();
  }

  return layoutPages(pagesOfItems)
    .map((lines) => lines.join("\n"))
    .join("\n---PAGE_BREAK---\n");
}
