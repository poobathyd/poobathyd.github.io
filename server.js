import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/readme.md',
]);

export function isBlockedPath(requestPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(requestPath);
  } catch {
    return true;
  }

  const normalized = path.posix.normalize(decoded);
  const lower = normalized.toLowerCase();

  if (BLOCKED_FILES.has(lower)) {
    return true;
  }

  if (lower === '/node_modules' || lower.startsWith('/node_modules/')) {
    return true;
  }

  const segments = normalized.split('/').filter(Boolean);
  if (segments.some((segment) => segment.startsWith('.'))) {
    return true;
  }

  return false;
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    if (isBlockedPath(req.path)) {
      return res.status(404).send('Not Found');
    }
    return next();
  });

  app.use(
    express.static(__dirname, {
      extensions: ['html'],
      dotfiles: 'ignore',
    }),
  );

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isMainModule) {
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';
  const app = createApp();

  app.listen(PORT, HOST, () => {
    console.log(`Portfolio server running at http://${HOST}:${PORT}`);
  });
}
