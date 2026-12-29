import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 5173);
const API_TARGET = process.env.API_TARGET || 'http://localhost:8080';
const DIST_DIR = path.join(__dirname, 'dist-esbuild');

fs.mkdirSync(DIST_DIR, { recursive: true });

// Initial production-like bundle via esbuild (works even when native Rollup .node is blocked)
async function buildBundle() {
  await esbuild.build({
    entryPoints: [path.join(__dirname, 'src/main.jsx')],
    bundle: true,
    format: 'esm',
    sourcemap: true,
    loader: { '.js': 'jsx' },
    define: {
      'process.env.NODE_ENV': '"development"',
      'import.meta.env': '{"VITE_API_BASE_URL":"/api"}'
    },
    outdir: DIST_DIR
  });

  const indexHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
    .replace(
      '<script type="module" src="/src/main.jsx"></script>',
      '<link rel="stylesheet" href="/main.css" />\n    <script type="module" src="/main.js"></script>'
    );
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), indexHtml);
}

await buildBundle();
console.log('[InteEdge Frontend] Initial esbuild bundle ready.');

// Watch src/ for live rebuilds
let rebuildTimer = null;
fs.watch(path.join(__dirname, 'src'), { recursive: true }, () => {
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(async () => {
    try {
      await buildBundle();
      console.log('[InteEdge Frontend] Rebuilt bundle after file change.');
    } catch (e) {
      console.error('[InteEdge Frontend] Rebuild error:', e.message);
    }
  }, 150);
});

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.map': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function proxyApi(req, res) {
  const targetUrl = new URL(req.url, API_TARGET);
  const proxyReq = http.request(
    {
      hostname: targetUrl.hostname,
      port: targetUrl.port || 80,
      path: targetUrl.pathname + targetUrl.search,
      method: req.method,
      headers: {
        ...req.headers,
        host: targetUrl.host
      }
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );
  proxyReq.on('error', (err) => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: `Backend server unreachable at ${API_TARGET}: ${err.message}` }));
  });
  req.pipe(proxyReq, { end: true });
}

const server = http.createServer((req, res) => {
  if (req.url && req.url.startsWith('/api')) {
    return proxyApi(req, res);
  }

  const reqPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // SPA fallback for client-side routes
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`=====================================================================`);
  console.log(` InteEdge ESIC React Frontend running at http://localhost:${PORT}`);
  console.log(` Proxying /api requests to ${API_TARGET}`);
  console.log(`=====================================================================`);
});
