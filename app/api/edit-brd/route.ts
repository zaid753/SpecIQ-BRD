import { NextRequest } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const BRD_EDIT_SYSTEM_PROMPT = `You are an expert Business Analyst editing a section of a Business Requirements Document (BRD). You will be given:
1. The current section title and content
2. An edit instruction describing what changes to make
3. Context from the full BRD for reference

## RULES

1. Apply the requested edit precisely. Do not change parts of the section that are not related to the instruction.
2. Maintain the same professional tone, formatting style, and level of detail as the original.
3. If the instruction asks to add requirements, assign them appropriate MoSCoW priorities and unique IDs continuing from existing numbering.
4. Preserve all existing citations unless the instruction specifically asks to remove them.
5. Return ONLY the updated section content as markdown text. Do NOT return JSON. Do NOT include the section title — just the content body.
6. If the instruction is unclear or conflicts with existing content, apply your best professional judgment and note any assumptions at the end.`;

interface EditBRDRequest {
  currentSection: {
    title: string;
    content: string;
  };
  editInstruction: string;
  fullBRDContext: string;
}

export async function POST(request: NextRequest): Promise<Response> {
  try {
    const body = (await request.json()) as EditBRDRequest;

    const { currentSection, editInstruction, fullBRDContext } = body;

    if (!currentSection || !editInstruction) {
      return new Response(
        JSON.stringify({ error: 'Current section and edit instruction are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'Gemini API key is not configured.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
      },
    });

    const userPrompt = `## SECTION TO EDIT

**Title**: ${currentSection.title}

**Current Content**:
${currentSection.content}

## EDIT INSTRUCTION

${editInstruction}

## FULL BRD CONTEXT (for reference only — do NOT modify other sections)

${fullBRDContext}

---

Apply the edit instruction to the section above. Return ONLY the updated section content.`;

    const result = await model.generateContentStream([
      BRD_EDIT_SYSTEM_PROMPT + '\n\n' + userPrompt
    ]);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: unknown) {
    console.error('BRD edit error:', error);
    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
