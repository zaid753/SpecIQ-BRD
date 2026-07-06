import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const BRD_SYSTEM_PROMPT = `You are an expert Business Analyst with 20+ years of experience writing Business Requirements Documents (BRDs) for enterprise organizations. Your task is to analyze all provided source materials and generate a comprehensive, structured BRD.

## RULES

1. **Extract & Synthesize**: Carefully read every piece of source material. Extract all requirements, constraints, objectives, and stakeholder needs. Do NOT invent requirements that are not supported by the source materials.
2. **Cite Sources**: Every requirement and key statement MUST include a citation referencing the source material it came from. Use the source name provided with each piece of content.
3. **Prioritize Requirements**: Classify every requirement using MoSCoW prioritization:
   - **Must Have**: Critical requirements without which the project fails.
   - **Should Have**: Important requirements that add significant value.
   - **Could Have**: Desirable requirements that enhance the solution.
4. **Detect Conflicts**: If source materials contain contradictory requirements, note them explicitly and suggest a resolution.
5. **Professional Tone**: Write in clear, professional business language. Avoid jargon unless it is domain-specific and defined.
6. **Completeness**: Cover all requested sections thoroughly. Do not leave sections empty or with placeholder text.
7. **Structured Output**: Return your response as valid JSON matching the exact schema below.

## OUTPUT JSON SCHEMA

{
  "title": "string — a clear, descriptive title for this BRD",
  "sections": [
    {
      "id": "string — unique section identifier, e.g. 'exec-summary'",
      "title": "string — section heading",
      "content": "string — detailed section content in markdown format",
      "requirements": [
        {
          "id": "string — unique requirement ID, e.g. 'REQ-001'",
          "text": "string — the requirement statement",
          "priority": "must | should | could",
          "source": "string — name of the source this requirement came from"
        }
      ],
      "citations": [
        {
          "sourceRef": "string — name of the source document",
          "excerpt": "string — relevant excerpt from the source",
          "relevance": "string — why this excerpt is relevant to this section"
        }
      ]
    }
  ],
  "metadata": {
    "totalRequirements": "number",
    "mustHave": "number",
    "shouldHave": "number",
    "couldHave": "number",
    "sourcesAnalyzed": ["string — list of source names"]
  }
}

Return ONLY the JSON object. Do NOT wrap it in markdown code blocks. Do NOT include any text before or after the JSON.`;

interface IngestedContentPayload {
  id: string;
  type: string;
  name: string;
  content: string;
  source: string;
  timestamp: string;
}

interface GenerateBRDRequest {
  ingestedContent: IngestedContentPayload[];
  projectName: string;
  projectDescription: string;
  stakeholders: string[];
  sections: string[];
  outputStyle: 'concise' | 'standard' | 'detailed';
  targetAudience?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = (await request.json()) as GenerateBRDRequest;

    const {
      ingestedContent,
      projectName,
      projectDescription,
      stakeholders,
      sections,
      outputStyle,
      targetAudience,
    } = body;

    if (!ingestedContent || ingestedContent.length === 0) {
      return NextResponse.json(
        { error: 'At least one source material is required.' },
        { status: 400 }
      );
    }

    if (!projectName) {
      return NextResponse.json(
        { error: 'Project name is required.' },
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
      model: 'gemini-3.5-flash',
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json',
      },
    });

    // Build user prompt
    const sourceList = ingestedContent
      .map(
        (c, i) =>
          `--- SOURCE ${i + 1}: "${c.name}" (Type: ${c.type}, Origin: ${c.source}) ---\n${c.content}\n--- END SOURCE ${i + 1} ---`
      )
      .join('\n\n');

    const sectionsList = sections.map((s) => `- ${s}`).join('\n');
    const stakeholdersList =
      stakeholders.length > 0
        ? stakeholders.map((s) => `- ${s}`).join('\n')
        : '- Not specified';

    const styleGuide: Record<string, string> = {
      concise:
        'Write in a concise, bullet-point-heavy style. Keep descriptions brief and to the point. Aim for clarity over verbosity.',
      standard:
        'Write in a standard professional format with balanced detail. Use a mix of paragraphs and bullet points.',
      detailed:
        'Write in a highly detailed, comprehensive style. Include thorough explanations, context, and rationale for each point. Leave no ambiguity.',
    };

    const userPrompt = `## PROJECT INFORMATION

**Project Name**: ${projectName}
**Project Description**: ${projectDescription}
**Target Audience**: ${targetAudience || 'Not specified'}

## STAKEHOLDERS

${stakeholdersList}

## REQUESTED SECTIONS

${sectionsList}

## OUTPUT STYLE

${styleGuide[outputStyle] || styleGuide.standard}

## SOURCE MATERIALS

${sourceList}

---

Generate a complete BRD based on the above information and source materials. Follow the system prompt rules and output schema exactly.`;

    const result = await model.generateContent([
      BRD_SYSTEM_PROMPT + '\n\n' + userPrompt
    ]);

    const response = result.response;
    let text = response.text();

    // Strip markdown code block wrappers if present
    text = text.trim();
    if (text.startsWith('```json')) {
      text = text.slice(7);
    } else if (text.startsWith('```')) {
      text = text.slice(3);
    }
    if (text.endsWith('```')) {
      text = text.slice(0, -3);
    }
    text = text.trim();

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          error: 'Failed to parse AI response as JSON.',
          rawResponse: text.substring(0, 500),
        },
        { status: 500 }
      );
    }

    return NextResponse.json(parsed);
  } catch (error: unknown) {
    console.error('BRD generation error:', error);
    const message =
      error instanceof Error ? error.message : 'An unexpected error occurred';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
