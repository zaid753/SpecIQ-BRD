import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const CONFLICT_DETECTION_PROMPT = `You are an expert Business Analyst specializing in requirements analysis and conflict detection. Analyze the following list of requirements and identify any conflicts, contradictions, ambiguities, or overlaps between them.

## RULES

1. Compare each requirement against all others.
2. Identify three types of issues:
   - **contradiction**: Two requirements that directly conflict with each other and cannot both be satisfied.
   - **ambiguity**: A requirement that is vague or could be interpreted in multiple ways, potentially conflicting with another.
   - **overlap**: Two requirements that cover the same ground and should be consolidated.
3. For each conflict found, suggest a concrete resolution.
4. Be thorough but avoid false positives — only flag genuine issues.

## OUTPUT JSON SCHEMA

Return a JSON array of conflicts:

[
  {
    "req1Id": "string — ID of the first requirement",
    "req2Id": "string — ID of the second requirement",
    "conflictType": "contradiction | ambiguity | overlap",
    "description": "string — clear description of the conflict",
    "suggestedResolution": "string — how to resolve this conflict"
  }
]

If no conflicts are found, return an empty array: []

Return ONLY the JSON array. No additional text.`;

interface RequirementInput {
  id: string;
  text: string;
  source: string;
}

interface DetectConflictsRequest {
  requirements: RequirementInput[];
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as DetectConflictsRequest;

    const { requirements } = body;

    if (!requirements || requirements.length === 0) {
      return NextResponse.json(
        { error: 'At least one requirement is needed for conflict detection.' },
        { status: 400 }
      );
    }

    if (requirements.length < 2) {
      return NextResponse.json({ conflicts: [] });
    }

    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Gemini API key is not configured.' },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        temperature: 0.3,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    });

    const requirementsList = requirements
      .map((r) => `- **${r.id}** (Source: ${r.source}): ${r.text}`)
      .join('\n');

    const userPrompt = `## REQUIREMENTS TO ANALYZE

${requirementsList}

---

Analyze these ${requirements.length} requirements for conflicts, contradictions, ambiguities, and overlaps. Follow the system prompt rules and output schema exactly.`;

    const result = await model.generateContent([
      CONFLICT_DETECTION_PROMPT + '\n\n' + userPrompt
    ]);

    const response = result.response;
    let text = response.text().trim();

    // Strip markdown code block wrappers if present
    if (text.startsWith('```json')) {
      text = text.slice(7);
    } else if (text.startsWith('```')) {
      text = text.slice(3);
    }
    if (text.endsWith('```')) {
      text = text.slice(0, -3);
    }
    text = text.trim();

    let conflicts: unknown;
    try {
      conflicts = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          error: 'Failed to parse conflict detection response.',
          rawResponse: text.substring(0, 500),
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ conflicts });
  } catch (error: unknown) {
    console.error('Conflict detection error:', error);
    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
