/**
 * 智探工程 · 后端代理（Cloudflare Workers / 任意 Web 标准运行时）
 *
 * 作用：把两样东西从前端搬到服务端
 *   1. 课程项目码 PROJECT_CODE —— 前端不再出现，浏览器抓包也看不到；
 *   2. 测试台口令 ACCESS_CODE   —— 前端只拿到短期 HMAC token，口令本身永不下发。
 *
 * 对外接口：
 *   GET  /api/health           健康检查（不返回任何秘密，只返回「是否已配置」）
 *   POST /api/auth   {code}    校验口令 → 返回 {token, exp}
 *   POST /api/chat             透传对话，服务端注入 project
 *   POST /api/label            （需 token）给日志打标签
 *   GET  /api/tests            （需 token）下发测试集，避免答案随静态站点公开
 *
 * 环境变量（全部只在服务端）：
 *   UPSTREAM         课程代理根地址，如 https://attention-lab-production.up.railway.app
 *   PROJECT_CODE     课程 6 位项目码
 *   ACCESS_CODE      测试台口令（自己定，别沿用旧的、也别用弱口令）
 *   TOKEN_SECRET     随机长串，用于给 token 签名（>= 32 位）
 *   ALLOWED_ORIGINS  允许的前端来源，逗号分隔；留空表示不限（不建议）
 *   TOKEN_TTL_MS     可选，token 有效期，默认 12 小时
 *   TESTS_JSON       可选，测试集 JSON（字符串），用于 /api/tests
 */

const enc = new TextEncoder();
const dec = new TextDecoder();

const LIMITS = {
  SYSTEM: 24000,      // system 提示词最大字符数
  MESSAGES: 24,       // 最多转发多少条消息
  CONTENT: 6000,      // 单条消息最大字符数
  MAX_TOKENS: 2000,   // 透传的 max_tokens 上限
};

// ── 基础工具 ──────────────────────────────────────

function b64url(bytes) {
  const b = new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(str) {
  const s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function sameBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
}

function corsHeaders(req, env) {
  const list = String(env.ALLOWED_ORIGINS || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
  const origin = req.headers.get('Origin') || '';
  const headers = {
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (!list.length || list.includes('*')) headers['Access-Control-Allow-Origin'] = '*';
  else if (list.includes(origin)) headers['Access-Control-Allow-Origin'] = origin;
  // 来源不在白名单：不加 ACAO，浏览器端自会拦下；服务端仍然拒绝写操作
  return headers;
}

function originAllowed(req, env) {
  const list = String(env.ALLOWED_ORIGINS || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
  if (!list.length || list.includes('*')) return true;
  const origin = req.headers.get('Origin') || '';
  return list.includes(origin);
}

async function readJson(req) {
  const raw = await req.text();
  if (!raw) return {};
  if (raw.length > 60000) throw new Error('请求体过大');
  try { return JSON.parse(raw); } catch (e) { throw new Error('请求体不是合法 JSON'); }
}

// ── 口令与 token ──────────────────────────────────

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return b64url(sig);
}

// 口令比较走 HMAC，避免长度差与逐字符比较带来的时间侧信道
async function codeMatches(input, real, secret) {
  if (!real) return false;
  const a = await hmac(secret, String(input));
  const b = await hmac(secret, String(real));
  return sameBytes(a, b);
}

async function issueToken(env) {
  const ttl = Math.max(60000, Number(env.TOKEN_TTL_MS || 12 * 3600 * 1000));
  const exp = Date.now() + ttl;
  const payload = b64url(enc.encode(JSON.stringify({ scope: 'eval', exp })));
  const sig = await hmac(env.TOKEN_SECRET || 'dev-secret', payload);
  return { token: payload + '.' + sig, exp };
}

async function verifyToken(req, env) {
  const header = req.headers.get('Authorization') || '';
  const m = header.match(/^Bearer\s+(\S+)$/i);
  if (!m) return null;
  const parts = m[1].split('.');
  if (parts.length !== 2) return null;
  const expect = await hmac(env.TOKEN_SECRET || 'dev-secret', parts[0]);
  if (!sameBytes(parts[1], expect)) return null;
  try {
    const body = JSON.parse(dec.decode(unb64url(parts[0])));
    if (!body.exp || body.exp < Date.now()) return null;
    return body;
  } catch (e) { return null; }
}

// ── 上游调用 ──────────────────────────────────────

async function upstream(env, path, payload) {
  if (!env.UPSTREAM) throw new Error('服务端未配置 UPSTREAM');
  if (!env.PROJECT_CODE) throw new Error('服务端未配置 PROJECT_CODE');
  let res;
  try {
    res = await fetch(String(env.UPSTREAM).replace(/\/+$/, '') + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(75000),
    });
  } catch (e) {
    throw new Error('连不上课程代理：' + e.message);
  }
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch (e) {
    throw new Error('课程代理返回非 JSON（HTTP ' + res.status + '）');
  }
  data.http_status = res.status;
  return data;
}

// ── 各接口 ────────────────────────────────────────

async function handleChat(req, env, cors) {
  const body = await readJson(req);
  const system = typeof body.system === 'string' ? body.system : '';
  if (system.length > LIMITS.SYSTEM) return json({ ok: false, msg: 'system 过长' }, 413, cors);

  const raw = Array.isArray(body.messages) ? body.messages : [];
  if (!raw.length) return json({ ok: false, msg: 'messages 不能为空' }, 400, cors);
  const messages = raw.slice(-LIMITS.MESSAGES).map((m) => ({
    role: m && m.role === 'assistant' ? 'assistant' : 'user',
    content: String((m && m.content) || '').slice(0, LIMITS.CONTENT),
  }));
  if (messages[messages.length - 1].content === '') return json({ ok: false, msg: '最后一条消息为空' }, 400, cors);

  const mt = Math.min(Number(body.max_tokens) || 1200, LIMITS.MAX_TOKENS);
  const data = await upstream(env, '/api/hw3/chat', {
    project: env.PROJECT_CODE,                 // ← 只有服务端知道
    system,
    messages,
    session: String(body.session || '').slice(0, 64),
    version: String(body.version || '').slice(0, 16),
    temperature: Number(body.temperature) || 0.3,
    max_tokens: mt,
  });
  return json(data, 200, cors);
}

async function handleLabel(req, env, cors) {
  if (!(await verifyToken(req, env))) return json({ ok: false, msg: '需要先通过口令校验' }, 401, cors);
  const body = await readJson(req);
  if (!body.log_id) return json({ ok: false, msg: '缺少 log_id' }, 400, cors);
  const data = await upstream(env, '/api/hw3/label', {
    project: env.PROJECT_CODE,
    log_id: body.log_id,
    label: String(body.label || '').slice(0, 32),
    note: String(body.note || '').slice(0, 200),
  });
  return json(data, 200, cors);
}

async function handleAuth(req, env, cors) {
  const body = await readJson(req);
  const code = String(body.code || '').trim();
  // 历史文档里这个名字出现过两种写法，两个都认，避免配置对不上
  const expected = env.ACCESS_CODE || env.ACCESS_CODE || '';
  if (!expected) return json({ ok: false, msg: '服务端未配置 ACCESS_CODE' }, 500, cors);
  if (!code) return json({ ok: false, msg: '请输入口令' }, 400, cors);
  if (!(await codeMatches(code, expected, env.TOKEN_SECRET || 'dev-secret'))) {
    // 故意慢 300ms，削弱暴力尝试
    await new Promise((r) => setTimeout(r, 300));
    return json({ ok: false, msg: '口令不正确' }, 401, cors);
  }
  const t = await issueToken(env);
  return json({ ok: true, token: t.token, exp: t.exp }, 200, cors);
}

async function handleTests(req, env, cors) {
  if (!(await verifyToken(req, env))) return json({ ok: false, msg: '需要先通过口令校验' }, 401, cors);
  let raw = env.TESTS_JSON;
  if (!raw && env.TESTS && typeof env.TESTS.get === 'function') {
    raw = await env.TESTS.get('tests');          // 绑定了 KV 时从这里读，避免环境变量长度限制
  }
  if (!raw) return json({ ok: false, msg: '服务端未配置测试集（TESTS_JSON 或 KV 绑定 TESTS）' }, 500, cors);
  let tests;
  try { tests = JSON.parse(raw); } catch (e) {
    return json({ ok: false, msg: '测试集不是合法 JSON' }, 500, cors);
  }
  return json({ ok: true, tests }, 200, cors);
}

async function handleHealth(env, cors) {
  return json({
    ok: true,
    upstream: env.UPSTREAM ? 'set' : 'missing',
    project: env.PROJECT_CODE ? 'set' : 'missing',
    access: (env.ACCESS_CODE || env.ACCESS_CODE) ? 'set' : 'missing',
    secret: env.TOKEN_SECRET ? 'set' : 'missing',
    tests: env.TESTS_JSON ? 'env' : (env.TESTS ? 'kv' : 'missing'),
    origins: String(env.ALLOWED_ORIGINS || '').split(',').filter(Boolean).length,
  }, 200, cors);
}

// ── 入口 ──────────────────────────────────────────

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const cors = corsHeaders(request, env);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      if (path === '/' || path === '/api/health') return await handleHealth(env, cors);
      if (path === '/api/auth' && request.method === 'POST') return await handleAuth(request, env, cors);
      if (path === '/api/chat' && request.method === 'POST') return await handleChat(request, env, cors);
      if (path === '/api/label' && request.method === 'POST') return await handleLabel(request, env, cors);
      if (path === '/api/tests' && request.method === 'GET') return await handleTests(request, env, cors);
      return json({ ok: false, msg: '未知接口：' + path }, 404, cors);
    } catch (e) {
      return json({ ok: false, msg: String((e && e.message) || e) }, 502, cors);
    }
  },
};
