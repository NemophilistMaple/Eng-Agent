/**
 * 本地开发服务器（Node 18+，零依赖）
 *
 *   node server/dev-server.js
 *   → http://127.0.0.1:8787
 *
 * 同一个进程既做静态托管，又跑 worker.js 里那套接口，
 * 所以本地不需要另开 python -m http.server，也不会有跨域问题。
 * 环境变量从 server/.dev.vars 读（这个文件不进仓库）。
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from './worker.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const PORT = Number(process.env.PORT || 8787);

// ── 读取 server/.dev.vars ─────────────────────────
function loadVars() {
  const env = {};
  const file = path.join(HERE, '.dev.vars');
  if (fs.existsSync(file)) {
    for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
      const s = line.trim();
      if (!s || s.startsWith('#')) continue;
      const i = s.indexOf('=');
      if (i < 0) continue;
      env[s.slice(0, i).trim()] = s.slice(i + 1).trim();
    }
  }
  for (const k of ['UPSTREAM', 'PROJECT_CODE', 'ACCESS_CODE', 'TOKEN_SECRET', 'ALLOWED_ORIGINS', 'TOKEN_TTL_MS', 'TESTS_JSON']) {
    if (process.env[k]) env[k] = process.env[k];
  }
  if (!env.ALLOWED_ORIGINS) env.ALLOWED_ORIGINS = '*';
  // TESTS_JSON 允许写成「文件路径」，方便本地直接指向 tests.json
  if (env.TESTS_JSON && !env.TESTS_JSON.trim().startsWith('[')) {
    const p = path.resolve(HERE, env.TESTS_JSON);
    if (fs.existsSync(p)) env.TESTS_JSON = fs.readFileSync(p, 'utf8');
  }
  return env;
}

const ENV = loadVars();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

// ── 静态文件 ─────────────────────────────────────
function serveStatic(req, res, urlPath) {
  let rel;
  try { rel = decodeURIComponent(urlPath.split('?')[0]); } catch (e) { rel = '/'; }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end('forbidden'); return; }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 Not Found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
}

// ── 服务 ─────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  const urlPath = req.url || '/';

  if (!urlPath.startsWith('/api/')) { serveStatic(req, res, urlPath); return; }

  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);

  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (v == null) continue;
    headers.set(k, Array.isArray(v) ? v.join(',') : String(v));
  }
  // 本地没有浏览器来源时，补一个，方便直接在地址栏/curl 调试
  if (!headers.get('origin')) headers.set('origin', 'http://127.0.0.1:' + PORT);

  const request = new Request('http://127.0.0.1:' + PORT + urlPath, {
    method: req.method,
    headers,
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : body,
  });

  try {
    const out = await worker.fetch(request, ENV);
    res.statusCode = out.status;
    out.headers.forEach((v, k) => res.setHeader(k, v));
    res.end(Buffer.from(await out.arrayBuffer()));
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, msg: 'dev-server 异常：' + e.message }));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  const on = (k) => (ENV[k] ? '✓' : '✗');
  console.log(`本地服务已启动： http://127.0.0.1:${PORT}`);
  console.log(`  ${on('UPSTREAM')} UPSTREAM      ${ENV.UPSTREAM || '（缺）'}`);
  console.log(`  ${on('PROJECT_CODE')} PROJECT_CODE  ${ENV.PROJECT_CODE ? '已配置（不显示）' : '（缺）'}`);
  console.log(`  ${on('ACCESS_CODE')} ACCESS_CODE   ${ENV.ACCESS_CODE ? '已配置（不显示）' : '（缺）'}`);
  console.log(`  ${on('TOKEN_SECRET')} TOKEN_SECRET  ${ENV.TOKEN_SECRET ? '已配置（不显示）' : '（缺）'}`);
  console.log(`  ${on('TESTS_JSON')} TESTS_JSON    ${ENV.TESTS_JSON ? '已加载' : '（缺）'}`);
  console.log('  提示：首次使用先复制 server/.dev.vars.example 为 server/.dev.vars 再填值。');
});
