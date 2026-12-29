import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import healthHandler from './api/health.js';
import sarvamSttHandler from './api/sarvam/stt.js';
import sarvamTtsHandler from './api/sarvam/tts.js';
import sarvamDemoHandler from './api/sarvam/demo.js';
import voiceAssistantHandler from './api/voice/assistant.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Security headers suitable for AI Studio iframe preview
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Mount the exact same serverless function handlers used on Vercel.
// Note: Do NOT apply express.json() globally so /api/sarvam/stt streams raw multipart WAV to multer.
app.all('/api/health', (req: Request, res: Response) => {
  healthHandler(req, res);
});

app.all('/api/sarvam/stt', (req: Request, res: Response) => {
  void sarvamSttHandler(req, res);
});

app.all('/api/sarvam/tts', express.json({ limit: '2mb' }), (req: Request, res: Response) => {
  void sarvamTtsHandler(req, res);
});

app.all('/api/sarvam/demo', express.json({ limit: '2mb' }), (req: Request, res: Response) => {
  void sarvamDemoHandler(req, res);
});

app.all('/api/voice/assistant', express.json({ limit: '2mb' }), (req: Request, res: Response) => {
  void voiceAssistantHandler(req, res);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '.');
    const indexPath = fs.existsSync(path.join(distDir, 'index.html'))
      ? path.join(distDir, 'index.html')
      : path.resolve(__dirname, '../dist/index.html');
    const staticDir = path.dirname(indexPath);
    app.use(express.static(staticDir));
    app.get('*', (_req, res) => {
      res.sendFile(indexPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vidya Sahayak AI server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
