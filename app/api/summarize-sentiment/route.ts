import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const SENTIMENT_ANALYSIS_PROMPT = `You are an expert stakeholder analyst. Analyze the provided source materials and stakeholder list to determine each stakeholder's sentiment, concerns, priorities, and engagement level.

## RULES

1. Infer sentiment from the tone, language, and content of source materials attributed to or mentioning each stakeholder.
2. Identify specific concerns raised by or about each stakeholder.
3. Determine their priorities based on what they emphasize most.
4. Assess engagement level based on the volume and depth of their input.
5. If a stakeholder is listed but has no corresponding source material, mark their sentiment as "neutral" with engagement "low".

## OUTPUT JSON SCHEMA

Return a JSON array of stakeholder sentiments:

[
  {
    "name": "string — stakeholder name",
    "sentiment": "positive | neutral | negative | mixed",
    "concerns": ["string — list of specific concerns"],
    "priorities": ["string — list of priorities"],
    "engagementLevel": "high | medium | low"
  }
]

Return ONLY the JSON array. No additional text.`;

interface IngestedContentInput {
  id: string;
  type: string;
  name: string;
  content: string;
  source: string;
  timestamp: string;
}

interface SentimentRequest {
  ingestedContent: IngestedContentInput[];
  stakeholders: string[];
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as SentimentRequest;

    const { ingestedContent, stakeholders } = body;

    if (!stakeholders || stakeholders.length === 0) {
      return NextResponse.json(
        { error: 'At least one stakeholder is required for sentiment analysis.' },
        { status: 400 }
      );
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
        temperature: 0.5,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    });

    const stakeholdersList = stakeholders.map((s) => `- ${s}`).join('\n');

    const sourceList =
      ingestedContent && ingestedContent.length > 0
        ? ingestedContent
            .map(
              (c, i) =>
                `--- SOURCE ${i + 1}: "${c.name}" (Type: ${c.type}, Origin: ${c.source}) ---\n${c.content}\n--- END SOURCE ${i + 1} ---`
            )
            .join('\n\n')
        : 'No source materials provided.';

    const userPrompt = `## STAKEHOLDERS TO ANALYZE

${stakeholdersList}

## SOURCE MATERIALS

${sourceList}

---

Analyze the stakeholders' sentiment, concerns, priorities, and engagement level based on the source materials. Follow the system prompt rules and output schema exactly.`;

    const result = await model.generateContent([
      SENTIMENT_ANALYSIS_PROMPT + '\n\n' + userPrompt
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

    let sentiments: unknown;
    try {
      sentiments = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          error: 'Failed to parse sentiment analysis response.',
          rawResponse: text.substring(0, 500),
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ sentiments });
  } catch (error: unknown) {
    console.error('Sentiment analysis error:', error);
    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
