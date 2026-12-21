import { describeFileReadError } from "./fileErrors";
import {
  QUESTION_FILE_EXTENSIONS,
  QUESTION_FILE_ACCEPT,
  QUESTION_FILE_LABEL,
  getFileExtension,
  getFileSizeError,
  isSupportedQuestionFile,
} from "./questionFileConstants";

export {
  QUESTION_FILE_EXTENSIONS,
  QUESTION_FILE_ACCEPT,
  QUESTION_FILE_LABEL,
  getFileExtension,
  isSupportedQuestionFile,
};

/**
 * Reads the text of a question file (PDF, DOCX or TXT).
 * Uses dynamic imports to keep main bundle small.
 * @returns {{ text: string, usedOcr: boolean, extension: string }}
 */
export async function readQuestionFile(file, options = {}) {
  const tooLarge = getFileSizeError(file);
  if (tooLarge) throw new Error(tooLarge);

  try {
    return await readByExtension(file, options);
  } catch (error) {
    // Unsupported types keep their own wording; everything else becomes a clear sentence.
    if (/^Only .* question files are supported/.test(error?.message || "")) throw error;
    throw new Error(describeFileReadError(error, file), { cause: error });
  }
}

async function readByExtension(file, { onProgress } = {}) {
  const extension = getFileExtension(file);

  if (extension === "pdf") {
    const { extractTextFromPdf } = await import("./pdfExtractor");
    const result = await extractTextFromPdf(file, { onProgress });
    return {
      text: result.text || "",
      usedOcr: Boolean(result.usedOcr),
      extension,
    };
  }

  if (extension === "docx") {
    const { extractTextFromDocx } = await import("./docxExtractor");
    onProgress?.({ message: "Reading Word file..." });
    return { text: await extractTextFromDocx(file), usedOcr: false, extension };
  }

  if (extension === "txt") {
    const { extractTextFromTxt } = await import("./textFileExtractor");
    onProgress?.({ message: "Reading text file..." });
    return { text: await extractTextFromTxt(file), usedOcr: false, extension };
  }

  throw new Error(`Only ${QUESTION_FILE_LABEL} question files are supported.`);
}
