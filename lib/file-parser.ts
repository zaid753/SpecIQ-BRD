interface ParseResult {
  text: string;
  wordCount: number;
  fileType: string;
}

export async function parseFile(file: File): Promise<ParseResult> {
  const name = file.name.toLowerCase();
  const extension = name.split('.').pop() || '';

  if (['txt', 'md'].includes(extension)) {
    return parseTextFile(file, extension);
  }

  if (extension === 'csv') {
    return parseCSVFile(file);
  }

  if (['pdf', 'docx'].includes(extension)) {
    return parseViaAPI(file, extension);
  }

  throw new Error(
    `Unsupported file type: .${extension}. Supported types: .txt, .md, .csv, .pdf, .docx`
  );
}

async function parseTextFile(file: File, extension: string): Promise<ParseResult> {
  const text = await readFileAsText(file);
  return {
    text,
    wordCount: countWords(text),
    fileType: extension === 'md' ? 'markdown' : 'text',
  };
}

async function parseCSVFile(file: File): Promise<ParseResult> {
  const raw = await readFileAsText(file);
  const lines = raw.split('\n').filter((line) => line.trim().length > 0);

  if (lines.length === 0) {
    return { text: '', wordCount: 0, fileType: 'csv' };
  }

  const headers = parseCSVLine(lines[0]);
  const rows = lines.slice(1).map(parseCSVLine);

  let formattedText = `## CSV Data (${rows.length} rows, ${headers.length} columns)\n\n`;
  formattedText += `**Columns**: ${headers.join(', ')}\n\n`;

  rows.forEach((row, idx) => {
    formattedText += `### Row ${idx + 1}\n`;
    headers.forEach((header, colIdx) => {
      formattedText += `- **${header}**: ${row[colIdx] || ''}\n`;
    });
    formattedText += '\n';
  });

  return {
    text: formattedText,
    wordCount: countWords(formattedText),
    fileType: 'csv',
  };
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());

  return result;
}

async function parseViaAPI(file: File, extension: string): Promise<ParseResult> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/extract-text', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(
      error.error || `Failed to parse ${extension.toUpperCase()} file`
    );
  }

  const data = (await response.json()) as ParseResult;
  return data;
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}
