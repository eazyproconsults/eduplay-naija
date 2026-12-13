// Local server that behaves like Vercel: serves the static files and runs api/*.js as functions.
// Usage: DATABASE_URL=postgres://... ADMIN_TOKEN=... node tools/dev-server.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.argv[2]) || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };

function vercelRes(res) {
  res.status = (c) => { res.statusCode = c; return res; };
  res.json = (o) => { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); return res; };
  return res;
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    const api = url.pathname.match(/^\/api\/([a-z0-9-]+)$/);
    if (api) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const raw = Buffer.concat(chunks).toString();
      req.body = /json/.test(req.headers['content-type'] || '') && raw ? JSON.parse(raw) : raw;
      req.query = Object.fromEntries(url.searchParams);
      const mod = await import(pathToFileURL(join(ROOT, 'api', api[1] + '.js')).href);
      return await mod.default(req, vercelRes(res));
    }
    let file = normalize(join(ROOT, decodeURIComponent(url.pathname)));
    if (!file.startsWith(ROOT) || /[\\/](node_modules|\.git|api)([\\/]|$)/.test(file.slice(ROOT.length))) { res.statusCode = 404; return res.end(); }
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.setHeader('Content-Type', TYPES[extname(file)] || 'application/octet-stream');
    res.end(body);
  } catch (e) {
    if (e.code !== 'ENOENT') console.error(e);
    res.statusCode = e.code === 'ENOENT' ? 404 : 500; res.end();
  }
}).listen(PORT, () => console.log(`EduPlay Naija on http://localhost:${PORT}`));
