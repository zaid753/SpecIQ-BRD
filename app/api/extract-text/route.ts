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

  // use pdf-parse 1.1.1 direct library import to avoid index.js buggy isDebugMode
  const pdfParse = require('pdf-parse/lib/pdf-parse.js');
  const result = await pdfParse(buffer);

  const text: string = result.text ?? '';

  if (!text || text.trim().length === 0) {
    throw new Error(
      'Could not extract text from PDF. The file may be image-based or encrypted.'
    );
  }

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
