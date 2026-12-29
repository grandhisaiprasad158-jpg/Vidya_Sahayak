import multer from 'multer';
import {
  ensureMethod,
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../_lib/http.js';
import { ALLOWED_LANGUAGES, isValidLang } from '../_lib/sarvam.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      'audio/wav',
      'audio/wave',
      'audio/x-wav',
      'audio/webm',
      'audio/ogg',
      'audio/mpeg',
      'audio/mp4',
      'audio/flac',
    ];
    if (allowedMimes.includes(file.mimetype) || file.originalname.toLowerCase().endsWith('.wav')) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported audio MIME type: ${file.mimetype}. Please record or upload a WAV file.`));
    }
  },
});

type MulterRequest = ServerlessRequest & {
  file?: Express.Multer.File;
};

export default async function handler(
  req: MulterRequest,
  res: ServerlessResponse
): Promise<void> {
  if (!ensureMethod(req, res, 'POST')) return;

  await new Promise<void>((resolve) => {
    const single = upload.single('file');
    single(req as never, res as never, async (uploadErr: unknown) => {
      try {
        if (uploadErr) {
          sendJson(res, 400, {
            error: uploadErr instanceof Error ? uploadErr.message : 'Invalid audio upload.',
          });
          resolve();
          return;
        }

        const sarvamKey = process.env.SARVAM_API_KEY;
        if (!sarvamKey) {
          sendJson(res, 503, {
            error:
              'SARVAM_API_KEY is not configured on the server. Add it in Settings → Secrets to enable Sarvam AI Speech-to-Text (saaras:v4).',
          });
          resolve();
          return;
        }

        if (!req.file || req.file.buffer.length === 0) {
          sendJson(res, 400, {
            error: 'No audio file received. Record your question and try again.',
          });
          resolve();
          return;
        }

        const bodyObj = (req.body && typeof req.body === 'object' ? req.body : {}) as {
          language_code?: unknown;
        };
        const langParam = bodyObj.language_code;
        if (!isValidLang(langParam)) {
          sendJson(res, 400, {
            error: `Unsupported language_code. Choose one of: ${ALLOWED_LANGUAGES.join(', ')}`,
          });
          resolve();
          return;
        }

        const formData = new FormData();
        const blob = new Blob([new Uint8Array(req.file.buffer)], {
          type: req.file.mimetype || 'audio/wav',
        });
        formData.append('file', blob, req.file.originalname || 'recording.wav');
        formData.append('model', 'saaras:v4');
        formData.append('mode', 'transcribe');
        formData.append('language_code', langParam);

        const sarvamRes = await fetch('https://api.sarvam.ai/speech-to-text', {
          method: 'POST',
          headers: {
            'api-subscription-key': sarvamKey,
          },
          body: formData,
        });

        const rawText = await sarvamRes.text();
        if (!sarvamRes.ok) {
          let detail = `Sarvam STT error (HTTP ${sarvamRes.status})`;
          try {
            const parsed = JSON.parse(rawText);
            detail = parsed?.error?.message || parsed?.message || parsed?.detail || detail;
          } catch {
            if (rawText) detail = `${detail}: ${rawText.slice(0, 200)}`;
          }
          sendJson(res, sarvamRes.status, { error: detail });
          resolve();
          return;
        }

        const data = JSON.parse(rawText) as {
          transcript?: string;
          language_code?: string;
          request_id?: string;
        };

        sendJson(res, 200, {
          transcript: (data.transcript ?? '').trim(),
          language_code: data.language_code ?? langParam,
          request_id: data.request_id,
        });
      } catch (err) {
        sendJson(res, 502, {
          error:
            err instanceof Error
              ? err.message
              : 'Failed to reach Sarvam Speech-to-Text service.',
        });
      } finally {
        resolve();
      }
    });
  });
}
