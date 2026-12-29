import {
  ensureMethod,
  readJsonBody,
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../_lib/http.js';
import {
  ALLOWED_LANGUAGES,
  ALLOWED_SPEAKERS,
  callSarvamTts,
  isValidLang,
  LANGUAGE_META,
} from '../_lib/sarvam.js';

interface TtsBody {
  text?: unknown;
  language_code?: unknown;
  speaker?: unknown;
  pace?: unknown;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (!ensureMethod(req, res, 'POST')) return;

  let body: TtsBody;
  try {
    body = await readJsonBody<TtsBody>(req);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Invalid JSON request body.',
    });
    return;
  }

  const { text, language_code, speaker, pace } = body ?? {};
  if (typeof text !== 'string' || !text.trim()) {
    sendJson(res, 400, { error: 'speechText must be a non-empty string.' });
    return;
  }
  if (!isValidLang(language_code)) {
    sendJson(res, 400, {
      error: `Unsupported language_code. Choose one of: ${ALLOWED_LANGUAGES.join(', ')}`,
    });
    return;
  }

  const speakerStr = typeof speaker === 'string' ? speaker : undefined;
  const paceNum = typeof pace === 'number' ? pace : undefined;

  try {
    const result = await callSarvamTts(text.trim(), language_code, speakerStr, paceNum);
    sendJson(res, 200, {
      audioBase64: result.audioBase64,
      request_id: result.requestId,
      mimeType: 'audio/wav',
      model: 'bulbul:v3',
      speaker:
        speakerStr && ALLOWED_SPEAKERS.has(speakerStr)
          ? speakerStr
          : LANGUAGE_META[language_code].speaker,
    });
  } catch (err) {
    const status = (err as Error & { statusCode?: number }).statusCode ?? 502;
    sendJson(res, status, {
      error:
        err instanceof Error
          ? err.message
          : 'Failed to synthesize audio via Sarvam bulbul:v3.',
    });
  }
}
