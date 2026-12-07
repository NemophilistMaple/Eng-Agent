// 作业三 · 调用课程大模型代理（index.html 与 eval.html 共用）
// 请求发到 LAB/api/hw3/chat，服务器用老师的 key 调用 DeepSeek，并记日志（按项目码、版本、对话编号）。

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
  const keep = messages.slice(-(C.KEEP_TURNS * 2 + 1));          // 只保留最近几轮（记忆窗口）
  const payload = JSON.stringify({
    project: C.PROJECT,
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
      res = await fetch(C.LAB + '/api/hw3/chat', {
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
  const C = window.CONFIG;
  const res = await fetch(C.LAB + '/api/hw3/label', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ project: C.PROJECT, log_id: logId, label, note }),
  });
  return res.json();
}

// 把模型回答安全地显示成 HTML：先转义，再处理 **粗体**、`代码`、换行（不执行模型输出里的任何 HTML）
function renderReply(text) {
  const esc = String(text || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  return esc.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
}

window.askAgent = askAgent; window.labelLog = labelLog; window.renderReply = renderReply;
window.newSession = newSession; window.cleanReply = cleanReply;
