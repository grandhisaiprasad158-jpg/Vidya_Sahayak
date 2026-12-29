import type { GoogleGenAI } from '@google/genai';
import {
  ensureMethod,
  readJsonBody,
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../_lib/http.js';
import { getGeminiClient, isValidLang, LANGUAGE_META } from '../_lib/sarvam.js';

interface AssistantBody {
  query?: unknown;
  languageCode?: unknown;
  studentProfile?: unknown;
  scholarshipsSummary?: unknown;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (!ensureMethod(req, res, 'POST')) return;

  let body: AssistantBody;
  try {
    body = await readJsonBody<AssistantBody>(req);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Invalid JSON request body.',
    });
    return;
  }

  const { query, languageCode, studentProfile, scholarshipsSummary } = body ?? {};
  if (typeof query !== 'string' || !query.trim() || query.trim().length > 1000) {
    sendJson(res, 400, {
      error: 'Please enter or speak a question (1 to 1000 characters).',
    });
    return;
  }
  if (!isValidLang(languageCode)) {
    sendJson(res, 400, { error: 'Unsupported languageCode.' });
    return;
  }

  const meta = LANGUAGE_META[languageCode];

  let ai: GoogleGenAI;
  try {
    ai = getGeminiClient();
  } catch (err) {
    sendJson(res, 503, {
      error: err instanceof Error ? err.message : 'GEMINI_API_KEY is missing on the server.',
    });
    return;
  }

  const safeProfile =
    typeof studentProfile === 'object' && studentProfile !== null ? studentProfile : {};
  const safeScholarships = Array.isArray(scholarshipsSummary)
    ? scholarshipsSummary.slice(0, 20)
    : [];

  const systemInstruction = `You are Vidya Sahayak AI, a helpful Indian state scholarship advisor.
Return strictly valid JSON with two SEPARATE text fields:
1. "displayText": Written in ${meta.romanStyle}. Concise, friendly, clear prose with exact rupee amounts (e.g., Rs 65,000), scheme names, portal URLs, and eligibility verdicts. No markdown symbols (*, #) or emojis. Max 90 words.
2. "speechText": Written in PURE ${meta.nativeScript} ONLY for Sarvam AI bulbul:v3 text-to-speech playback. Spell out numbers naturally in ${meta.name} words (no ₹ symbols, no slashes, no English acronyms unless commonly spoken). Natural conversational sentences. Max 90 words.
3. "matchedSchemeIds": Array of up to 4 matching scheme IDs from the provided list.
4. "suggestedFollowUps": Array of 3 short follow-up questions in ${meta.romanStyle}.

Ground your answer in the provided student profile and scholarship catalog. If a student asks about another state, answer accurately from the catalog.`;

  const prompt = JSON.stringify({
    question: query.trim(),
    language: meta.name,
    studentProfile: safeProfile,
    scholarships: safeScholarships,
  });

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            displayText: { type: 'string' },
            speechText: { type: 'string' },
            matchedSchemeIds: { type: 'array', items: { type: 'string' } },
            suggestedFollowUps: { type: 'array', items: { type: 'string' } },
          },
          required: ['displayText', 'speechText', 'matchedSchemeIds', 'suggestedFollowUps'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      sendJson(res, 502, { error: 'Gemini returned an empty response.' });
      return;
    }

    const parsed = JSON.parse(raw) as {
      displayText: string;
      speechText: string;
      matchedSchemeIds?: string[];
      suggestedFollowUps?: string[];
    };

    sendJson(res, 200, {
      languageCode,
      languageName: meta.name,
      speaker: meta.speaker,
      displayText: parsed.displayText,
      speechText: parsed.speechText,
      matchedSchemeIds: Array.isArray(parsed.matchedSchemeIds) ? parsed.matchedSchemeIds : [],
      suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
        ? parsed.suggestedFollowUps.slice(0, 3)
        : [],
    });
  } catch (err) {
    sendJson(res, 502, {
      error: err instanceof Error ? err.message : 'Failed to generate scholarship answer.',
    });
  }
}
