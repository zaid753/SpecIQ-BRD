import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided.' },
        { status: 400 }
      );
    }

    const name = file.name.toLowerCase();
    const extension = name.split('.').pop() || '';
    let text = '';
    let fileType = '';

    if (['txt', 'md'].includes(extension)) {
      text = await file.text();
      fileType = extension === 'md' ? 'markdown' : 'text';
    } else if (extension === 'csv') {
      text = await file.text();
      fileType = 'csv';
    } else if (extension === 'pdf') {
      text = await extractPDFText(file);
      fileType = 'pdf';
    } else if (extension === 'docx') {
      text = await extractDOCXText(file);
      fileType = 'docx';
    } else {
      return NextResponse.json(
        {
          error: `Unsupported file type: .${extension}. Supported: .txt, .md, .csv, .pdf, .docx`,
        },
        { status: 400 }
      );
    }

    const wordCount = text
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 0).length;

    return NextResponse.json({ text, wordCount, fileType });
  } catch (error: unknown) {
    console.error('Text extraction error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to extract text from file';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function extractPDFText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // pdfjs-dist requires workerSrc to be set; point to the actual worker .mjs file
  const path = await import('path');
  const { pathToFileURL } = await import('url');
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const workerPath = path.default.resolve(
    process.cwd(),
    'node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs'
  );
  pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href;

  // pdf-parse v2.x exports a PDFParse class (not a default function)
  const { PDFParse } = await import('pdf-parse');
  const parser = new PDFParse({ data: buffer });
  const result = await parser.getText();

  const text: string = result.text ?? '';

  if (!text || text.trim().length === 0) {
    throw new Error(
      'Could not extract text from PDF. The file may be image-based or encrypted.'
    );
  }

  await parser.destroy();
  return text;
}

async function extractDOCXText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ buffer });

  if (!result.value || result.value.trim().length === 0) {
    throw new Error('Could not extract text from DOCX file.');
  }

  return result.value;
}
