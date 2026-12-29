import type { IncomingMessage, ServerResponse } from 'node:http';

export interface ServerlessRequest extends IncomingMessage {
  body?: unknown;
  query?: unknown;
}

export interface ServerlessResponse extends ServerResponse {
  status?: (code: number) => ServerlessResponse;
  json?: (payload: unknown) => void;
}

export function applySecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function sendJson(
  res: ServerlessResponse,
  statusCode: number,
  payload: unknown
): void {
  applySecurityHeaders(res);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    const withStatus = res.status(statusCode);
    if (typeof withStatus.json === 'function') {
      withStatus.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.end(JSON.stringify(payload));
}

export function ensureMethod(
  req: ServerlessRequest,
  res: ServerlessResponse,
  allowedMethod: 'GET' | 'POST'
): boolean {
  const method = (req.method || '').toUpperCase();
  if (method === 'OPTIONS') {
    applySecurityHeaders(res);
    res.setHeader('Allow', `${allowedMethod}, OPTIONS`);
    res.statusCode = 204;
    res.end();
    return false;
  }
  if (method !== allowedMethod) {
    res.setHeader('Allow', `${allowedMethod}, OPTIONS`);
    sendJson(res, 405, { error: `Method ${method || 'UNKNOWN'} not allowed. Use ${allowedMethod}.` });
    return false;
  }
  return true;
}

const MAX_JSON_BYTES = 2 * 1024 * 1024;

export async function readJsonBody<T = Record<string, unknown>>(
  req: ServerlessRequest
): Promise<T> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return (req.body.trim() ? JSON.parse(req.body) : {}) as T;
    }
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8');
      return (text.trim() ? JSON.parse(text) : {}) as T;
    }
    if (typeof req.body === 'object') {
      return req.body as T;
    }
  }

  return await new Promise<T>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_JSON_BYTES) {
        reject(new Error('Request JSON body exceeds 2 MB limit.'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({} as T);
        return;
      }
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve((text.trim() ? JSON.parse(text) : {}) as T);
      } catch {
        reject(new Error('Invalid JSON in request body.'));
      }
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}
