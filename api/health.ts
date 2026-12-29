import {
  ensureMethod,
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from './_lib/http.js';
import { ALLOWED_LANGUAGES } from './_lib/sarvam.js';

export default function handler(req: ServerlessRequest, res: ServerlessResponse): void {
  if (!ensureMethod(req, res, 'GET')) return;

  sendJson(res, 200, {
    ok: true,
    hasSarvamKey: Boolean(process.env.SARVAM_API_KEY),
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    languages: ALLOWED_LANGUAGES,
  });
}
