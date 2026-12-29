import {
  ensureMethod,
  readJsonBody,
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../_lib/http.js';
import { callSarvamTts, isValidLang, LANGUAGE_META } from '../_lib/sarvam.js';

interface DemoBody {
  languageCode?: unknown;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (!ensureMethod(req, res, 'POST')) return;

  let body: DemoBody;
  try {
    body = await readJsonBody<DemoBody>(req);
  } catch (err) {
    sendJson(res, 400, {
      error: err instanceof Error ? err.message : 'Invalid JSON request body.',
    });
    return;
  }

  const { languageCode } = body ?? {};
  if (!isValidLang(languageCode)) {
    sendJson(res, 400, { error: 'Unsupported languageCode.' });
    return;
  }

  const meta = LANGUAGE_META[languageCode];
  let audioBase64: string | null = null;
  let ttsError: string | null = null;
  let requestId: string | undefined;

  try {
    const tts = await callSarvamTts(meta.demoSpeechText, languageCode, meta.speaker, 1.0);
    audioBase64 = tts.audioBase64;
    requestId = tts.requestId;
  } catch (err) {
    ttsError = err instanceof Error ? err.message : 'Sarvam TTS synthesis failed.';
  }

  sendJson(res, 200, {
    languageCode,
    languageName: meta.name,
    speaker: meta.speaker,
    query: meta.demoQuery,
    displayText: meta.demoDisplayText,
    speechText: meta.demoSpeechText,
    suggestedFollowUps: meta.demoFollowUps,
    audioBase64,
    mimeType: 'audio/wav',
    requestId,
    ttsError,
  });
}
