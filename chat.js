// 作业三 · 与自有后端代理通信（index.html 与 eval.html 共用）
//
// 前端只认识 CONFIG.API_BASE（自己的代理），不再直连课程代理，
// 因此浏览器里既看不到课程项目码，也看不到测试台口令。
// 代理实现见 server/worker.js。

const TOKEN_KEY = 'ztegr_eval_token';

function apiBase() {
  const b = (window.CONFIG && window.CONFIG.API_BASE) || '';
  return String(b).replace(/\/+$/, '');
}

function backendReady() {
  const b = window.CONFIG && window.CONFIG.API_BASE;
  // 空字符串表示「同源」（本地 dev-server 提供接口），也是有效配置；
  // 只有仍是占位符时才认为未配置。
  return typeof b === 'string' && b.indexOf('REPLACE-ME') < 0;
}

function backendHint() {
  return '后端未配置：本机请先运行 node server/dev-server.js；线上请在 config.js 里填 CONFIG.API_BASE。';
}

// ── 口令换 token（口令本身不下发、不落盘，只存短期 token）──────
function getToken() {
  try {
    const o = JSON.parse(sessionStorage.getItem(TOKEN_KEY) || 'null');
    if (o && o.token && o.exp > Date.now() + 30000) return o.token;
  } catch (e) {}
  return '';
}

function setToken(token, exp) {
  try { sessionStorage.setItem(TOKEN_KEY, JSON.stringify({ token, exp })); } catch (e) {}
}

function clearToken() {
  try { sessionStorage.removeItem(TOKEN_KEY); } catch (e) {}
}

async function authAgent(code) {
  if (!backendReady()) throw new Error(backendHint());
  let res;
  try {
    res = await fetch(apiBase() + '/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: String(code || '') }),
    });
  } catch (e) {
    throw new Error('连不上代理：' + e.message);
  }
  let r = {};
  try { r = await res.json(); } catch (e) {}
  if (!r.ok) throw new Error(r.msg || ('口令校验失败（HTTP ' + res.status + '）'));
  setToken(r.token, r.exp);
  return r;
}

async function loadTests() {
  if (!backendReady()) throw new Error(backendHint());
  const token = getToken();
  if (!token) throw new Error('请先输入口令');
  let res;
  try {
    res = await fetch(apiBase() + '/api/tests', { headers: { Authorization: 'Bearer ' + token } });
  } catch (e) {
    throw new Error('连不上代理：' + e.message);
  }
  let r = {};
  try { r = await res.json(); } catch (e) {}
  if (res.status === 401) { clearToken(); throw new Error('登录已过期，请重新输入口令'); }
  if (!r.ok || !Array.isArray(r.tests)) throw new Error(r.msg || '测试集加载失败');
  return r.tests;
}

function newSession() {
  return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// 服务端偶尔会在 reply 尾部附带安全分类标注（<ds_safety>...</ds_safety>）。
// 它不属于给用户的回答，必须在进入界面和 CSV 之前剥离。
function cleanReply(text) {
  return String(text || '').replace(/<ds_safety>[\s\S]*?<\/ds_safety>/gi, '').trim();
}

// messages：[{role:'user'|'assistant', content:'...'}, ...]，最后一条必须是用户的提问
async function askAgent(messages, { session, version } = {}) {
  const C = window.CONFIG;
  if (!backendReady()) throw new Error(backendHint());
  const keep = messages.slice(-(C.KEEP_TURNS * 2 + 1));          // 只保留最近几轮（记忆窗口）
  const payload = JSON.stringify({
    system: window.buildSystem(messages),
    messages: keep,
    session: session || '',
    version: version || C.VERSION,
    temperature: C.TEMPERATURE,
    max_tokens: C.MAX_TOKENS,
  });
  let res, lastErr;
  // 网络抖动 / 代理瞬断时自动重试一次，避免用户一点就看到 Failed to fetch
  for (let i = 0; i < 2; i++) {
    try {
      res = await fetch(apiBase() + '/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload,
      });
      lastErr = null; break;
    } catch (e) {
      lastErr = e;
      if (i === 0) await new Promise((r) => setTimeout(r, 700));
    }
  }
  if (lastErr) throw new Error('连不上服务器：请检查网络（' + lastErr.message + '）');
  let r;
  try { r = await res.json(); } catch (e) { throw new Error('服务器返回格式错误（HTTP ' + res.status + '）'); }
  if (!r.ok) throw new Error(r.msg || ('请求失败（HTTP ' + res.status + '）'));
  if (typeof r.reply === 'string') r.reply = cleanReply(r.reply);
  return r;   // { ok, reply, log_id, latency_ms, usage, quota: { calls_left, tokens_left } }
}

// 给一条回答打标签（测试页用）：label 如 correct / partial / wrong / refused / ok_refusal / over_refusal
async function labelLog(logId, label, note = '') {
  if (!backendReady()) throw new Error(backendHint());
  const token = getToken();
  if (!token) throw new Error('请先输入口令');
  const res = await fetch(apiBase() + '/api/label', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ log_id: logId, label, note }),
  });
  const r = await res.json().catch(() => ({}));
  if (res.status === 401) { clearToken(); throw new Error('登录已过期，请重新输入口令'); }
  if (!r.ok) throw new Error(r.msg || ('标签提交失败（HTTP ' + res.status + '）'));
  return r;
}

// 把模型回答安全地显示成 HTML：先转义，再处理 **粗体**、`代码`、换行（不执行模型输出里的任何 HTML）
//
// v9 起支持「整行公式」：提示词要求模型把公式单独写成一行并用反引号包住整行
// （或写成 $$…$$、```…``` 围栏）。这类行不再当代码，而是排成一条独立公式带（.fm），
// 免得公式挤在句子中间、字号与正文一样大、等号和减号糊成一团。
function renderReply(text) {
  const escapeHTML = (s) => String(s == null ? '' : s)
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 只做「看得到差别」的替换：撇号、比较符、箭头、ASCII 减号；不动字母和数字
  const prettyMath = (s) => String(s || '')
    .replace(/\s+/g, ' ')
    .replace(/([A-Za-z])'+(?![A-Za-z])/g, '$1′').replace(/’/g, '′')
    .replace(/<=/g, '≤').replace(/>=/g, '≥')
    .replace(/!=/g, '≠').replace(/->/g, '→').replace(/=>/g, '⇒')
    .replace(/(\w)\s*\/\s*(\w)/g, '$1/$2')
    .replace(/(^|[\s(=+])\-(?=\s|[\w(])/g, '$1−')
    .trim();
  // 斜杠除法 → 真分数（课程排版口径：除法不写 a / b）。只处理「操作数 / 操作数」这一种形态，
  // 操作数限定为字母数字与括号撇号，避免把网址、日期之类误当成分数。
  const fracify = (html) => html.replace(
    /(^|[\s=+−×÷(,])([A-Za-z0-9′().\[\]α-ωΑ-Ω]+)\s*\/\s*([A-Za-z0-9′().\[\]α-ωΑ-Ω]+)/g,
    (m, pre, a, b) => pre + '<span class="frac frac--tight"><span class="frac__num">' + a +
      '</span><span class="frac__den">' + b + '</span></span>'
  );
  const formulaBlock = (lines) => {
    const rows = (Array.isArray(lines) ? lines : [lines])
      .map(prettyMath).filter(Boolean).map(escapeHTML).map(fracify);
    return rows.length ? '<span class="fm">' + rows.join('<br>') + '</span>' : '';
  };
  // 行内：**粗体** + `代码`（副作用是公式里的星号也会变粗体，所以公式行走 formulaBlock）
  const inline = (s) => escapeHTML(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  // 整行公式的判据：整行就是一个反引号/$$ 包起来的片段，且里面有等号或运算符（
  // 只有 `SEEV` 这种单词时保留代码样式，不至于把术语也做成公式带）
  const FORMULA = /[=≈≤≥≠<>+−×÷^′]/;

  const parts = [];
  let fence = null;
  String(text || '').replace(/\r\n?/g, '\n').split('\n').forEach((raw) => {
    const line = raw.trim();
    if (/^```/.test(line)) {
      if (fence) { parts.push({ html: formulaBlock(fence), block: true }); fence = null; }
      else fence = [];
      return;
    }
    if (fence) { if (line) fence.push(line); return; }
    const m = line.match(/^`([^`]+)`$/) || line.match(/^\$\$([^$]+)\$\$$/);
    if (m && FORMULA.test(m[1]) && m[1].length <= 120) { parts.push({ html: formulaBlock(m[1]), block: true }); return; }
    parts.push({ html: inline(raw), block: false });
  });
  if (fence) parts.push({ html: formulaBlock(fence), block: true });

  // 块级公式前后不再插 <br>，否则会多出空行
  return parts.map((p, i) => (i && !p.block && !parts[i - 1].block ? '<br>' : '') + p.html).join('');
}

window.askAgent = askAgent; window.labelLog = labelLog; window.renderReply = renderReply;
window.newSession = newSession; window.cleanReply = cleanReply;
window.authAgent = authAgent; window.loadTests = loadTests;
window.getToken = getToken; window.clearToken = clearToken; window.backendReady = backendReady;
