import fs from 'fs';
import path from 'path';
import { PDFParse } from 'pdf-parse';

/**
 * Extract plain text from a PDF buffer for AI analysis.
 */
export const extractTextFromPdfBuffer = async (buffer) => {
  let parser;
  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    return (result.text || '').trim();
  } catch (err) {
    console.warn('PDF text extraction failed:', err.message);
    return '';
  } finally {
    if (parser) await parser.destroy().catch(() => {});
  }
};

/**
 * Load primary resume PDF text from Cloudinary URL or local storage.
 */
export const extractResumeText = async (resume) => {
  if (!resume?.cloudinaryUrl) return '';

  try {
    if (resume.cloudinaryPublicId?.startsWith('local-')) {
      const filename = resume.cloudinaryPublicId.replace('local-', '');
      const filePath = path.join(process.cwd(), 'public', 'uploads', filename);
      if (!fs.existsSync(filePath)) return '';
      const buffer = fs.readFileSync(filePath);
      return extractTextFromPdfBuffer(buffer);
    }

    const response = await fetch(resume.cloudinaryUrl);
    if (!response.ok) return '';
    const buffer = Buffer.from(await response.arrayBuffer());
    return extractTextFromPdfBuffer(buffer);
  } catch (err) {
    console.warn('Resume text fetch failed:', err.message);
    return '';
  }
};

/**
 * Extract text directly from an uploaded multer file buffer.
 */
export const extractTextFromUpload = async (file) => {
  if (!file?.buffer) return '';
  return extractTextFromPdfBuffer(file.buffer);
};
