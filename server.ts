import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { createServer as createViteServer } from 'vite';
import { app as honoApp } from './src/server/index';
import type { AppBindings } from './src/server/shared/types/env';

const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

function buildLocalBindings(): AppBindings {
  return {
    ENVIRONMENT: process.env.NODE_ENV ?? 'development',
    APP_URL: process.env.APP_URL ?? `http://localhost:${PORT}`,
    BANK_BIN: process.env.BANK_BIN ?? '970415',
    BANK_ACCOUNT_NO: process.env.BANK_ACCOUNT_NO ?? '0909982345',
    BANK_ACCOUNT_NAME: process.env.BANK_ACCOUNT_NAME ?? 'CONG TY TNHH TU VAN NANG TAM BAN LE',
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    JWT_SECRET: process.env.JWT_SECRET,
  };
}

async function toWebRequest(req: express.Request): Promise<Request> {
  const protocol = req.protocol || 'http';
  const host = req.get('host') || `localhost:${PORT}`;
  const url = `${protocol}://${host}${req.originalUrl}`;

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') {
      headers.set(key, value);
    } else if (Array.isArray(value)) {
      for (const item of value) {
        headers.append(key, item);
      }
    }
  }

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const bodyBuffer = hasBody
    ? await new Promise<Buffer>((resolve, reject) => {
        const chunks: Buffer[] = [];
        req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        req.on('end', () => resolve(Buffer.concat(chunks)));
        req.on('error', reject);
      })
    : undefined;

  return new Request(url, {
    method: req.method,
    headers,
    body: bodyBuffer && bodyBuffer.length > 0 ? new Uint8Array(bodyBuffer) : undefined,
  });
}

async function sendWebResponse(res: express.Response, webRes: Response): Promise<void> {
  res.status(webRes.status);
  webRes.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  if (!webRes.body) {
    res.end();
    return;
  }

  const nodeStream = Readable.fromWeb(webRes.body as unknown as import('node:stream/web').ReadableStream);
  nodeStream.pipe(res);
}

async function startServer() {
  const expressApp = express();
  const bindings = buildLocalBindings();

  expressApp.use(['/api', '/robots.txt', '/sitemap.xml', '/media'], async (req, res, next) => {
    try {
      const webReq = await toWebRequest(req);
      const webRes = await honoApp.fetch(webReq, bindings);
      await sendWebResponse(res, webRes);
    } catch (error) {
      next(error);
    }
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    expressApp.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    expressApp.use(express.static(distDir));
    expressApp.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  expressApp.listen(PORT, '0.0.0.0', () => {
    console.log(`Nang Tam Ban Le local server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
