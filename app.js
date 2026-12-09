// 智探工程 · 前端交互：导引 / 对话 / 学习中心（横向专题）/ 在线实验 / 密钥解锁
// 普通 script（非 ES module），保证 file:// 双击可用。

(function () {
  'use strict';

  const log = document.getElementById('log');
  const q = document.getElementById('q');
  const send = document.getElementById('send');
  const chatScroll = document.getElementById('chatScroll');
  // ── 周次轨道：两侧渐隐 + 翻页按钮。卡片被切掉一半时，用户才知道「后面还有」。──
  const weekWrap = document.getElementById('weekWrap');
  const weekTrack = document.getElementById('weekTrack');
  const weekPrev = document.getElementById('weekPrev');
  const weekNext = document.getElementById('weekNext');
  function syncWeekNav() {
    if (!weekWrap || !weekTrack) return;
    const max = weekTrack.scrollWidth - weekTrack.clientWidth;
    const scrollable = max > 4;
    const atStart = !scrollable || weekTrack.scrollLeft <= 2;
    const atEnd = !scrollable || weekTrack.scrollLeft >= max - 2;
    weekWrap.classList.toggle('is-scrollable', scrollable);
    weekWrap.classList.toggle('at-start', atStart);
    weekWrap.classList.toggle('at-end', atEnd);
    weekPrev.hidden = atStart;
    weekNext.hidden = atEnd;
  }
  if (weekTrack) {
    const stepWeek = (dir) => weekTrack.scrollBy({
      left: dir * Math.max(280, Math.round(weekTrack.clientWidth * 0.72)),
      behavior: 'smooth',
    });
    weekPrev.onclick = () => stepWeek(-1);
    weekNext.onclick = () => stepWeek(1);
    weekTrack.addEventListener('scroll', syncWeekNav, { passive: true });
    window.addEventListener('resize', syncWeekNav);
  }
  // ── 对话空态：#log 里只剩一句 .empty 时，把「猜你想问」整块挪到垂直居中 ──
  const chatMain = document.querySelector('.chat-main');
  function syncEmptyState() {
    if (chatMain && log) chatMain.classList.toggle('is-empty', !!log.querySelector('.empty'));
  }
  if (log && window.MutationObserver) new MutationObserver(syncEmptyState).observe(log, { childList: true });
  // 所有工具函数必须先定义再使用：曾因 renderHistory() 早于 const esc 触发 TDZ，
  // 导致「有历史会话时整个 app.js 停摆、轮播空白」的偶发卡死。
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 概念定义：有 math 字段的用排版好的公式（真分数 / 根号 / 上下标 / 斜体变量），
  // 没有的退回纯文本。rows 里是我们自己写的 HTML（只有 i/b/sub/sup/frac），note 一律转义。
  function defHTML(k, inline) {
    const m = k && k.math;
    if (!m || !m.rows || !m.rows.length) return esc(k ? k.d : '');
    const note = m.note ? (inline ? '；' + esc(m.note) : '<span class="formula-note">' + esc(m.note) + '</span>') : '';
    // 行内：每条公式各自 nowrap，公式之间允许换行（长式子不会把气泡撑破）
    if (inline) return m.rows.map((r) => '<span class="formula-inline">' + r + '</span>').join('；') + note;
    return '<span class="formula">' + m.rows.map((r) => '<span class="formula__row">' + r + '</span>').join('') +
      '</span>' + note;
  }
  let messages = [], session = window.newSession(), lastQuestion = '', busy = false;
  let carTimer = null, carReady = false, carHover = false;

  // ── 多会话历史（localStorage，仅存本机；不影响课程服务器日志）──
  const HIST_KEY = 'ztegr_chat_history_v1';
  let history = [];
  try { history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]'); } catch (e) { history = []; }
  // 旧版本每次打开都会 ensureCurrent() 新建空「新对话」；加载时先清掉没有消息的会话，
  // 否则侧栏会被一串空话题占满（只保留真正聊过天的记录）。
  history = (Array.isArray(history) ? history : []).filter((h) => h && (h.messages || []).length);
  function saveHistory() {
    // 把当前对话写回历史（最多 30 条，按最后更新排序）。
    // 标题默认随第一条用户提问实时生成；只有用户手动改过才保留自定义标题。
    const old = history.find((h) => h.id === session);
    const title = old && old.custom ? old.title : autoTitle(messages);
    const rest = history.filter((h) => h.id !== session);
    const cur = { id: session, title, custom: !!(old && old.custom), updated: Date.now(), messages: messages.slice() };
    history = [cur, ...rest].slice(0, 30).filter((h) => h.id === session || (h.messages || []).length);
    flushHistory();
    renderHistory();
  }
  function ensureCurrent() {
    if (!history.some((h) => h.id === session)) saveHistory();
  }
  function autoTitle(msgs) {
    const first = (msgs || []).find((m) => m.role === 'user');
    if (!first) return '新对话';
    const s = String(first.content).replace(/\s+/g, ' ').trim();
    return s.length > 22 ? s.slice(0, 22) + '…' : s;
  }
  function fmtDate(ts) {
    const d = new Date(ts), now = new Date();
    const day = (x) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
    if (day(d) === day(now)) return '今天 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const y = new Date(now.getTime() - 86400000);
    if (day(d) === day(y)) return '昨天';
    return day(d);
  }
  function visibleHistory() {
    // 侧栏只展示「当前会话」与「有消息的会话」；空会话不占位
    return history.filter((h) => h.id === session || (h.messages || []).length);
  }
  function renderHistory() {
    const list = document.getElementById('historyList');
    const items = visibleHistory();
    // 计数只算真正聊过天的会话，新开但还没提问的不计
    document.getElementById('histCount').textContent = items.filter((h) => (h.messages || []).length).length;
    if (!items.length) { list.innerHTML = '<p class="history-empty">还没有历史对话。问第一个问题后，这里会自动生成话题。</p>'; return; }
    list.innerHTML = items.map((h) => {
      const turns = (h.messages || []).filter((m) => m.role === 'user').length;
      const meta = turns ? fmtDate(h.updated || Date.now()) + ' · ' + turns + ' 轮' : '新对话 · 等待第一个提问';
      return '<div class="history-item' + (h.id === session ? ' current' : '') + '" data-id="' + esc(h.id) + '">' +
        '<button type="button" class="history-open" data-id="' + esc(h.id) + '">' +
        '<b>' + esc(h.title || autoTitle(h.messages)) + '</b>' +
        '<span>' + meta + '</span></button>' +
        '<button type="button" class="history-rename" data-id="' + esc(h.id) + '" title="修改话题标题">✎</button>' +
        '<button type="button" class="history-del" data-id="' + esc(h.id) + '" title="删除">×</button></div>';
    }).join('');
    list.querySelectorAll('.history-open').forEach((b) => b.onclick = () => openSession(b.dataset.id));
    // 行内改标题：Enter / 失焦保存，Esc 取消；自定义后不再被自动生成覆盖
    list.querySelectorAll('.history-rename').forEach((b) => b.onclick = () => {
      const item = b.closest('.history-item');
      const label = item && item.querySelector('.history-open b');
      if (!label) return;
      const input = document.createElement('input');
      input.type = 'text'; input.className = 'history-title-input';
      input.value = label.textContent; input.maxLength = 40;
      label.replaceWith(input); input.focus(); input.select();
      let done = false;
      const commit = () => {
        if (done) return; done = true;
        const t = input.value.trim();
        const h = history.find((x) => x.id === b.dataset.id);
        if (t && h) { h.title = t.slice(0, 40); h.custom = true; flushHistory(); }
        renderHistory();
      };
      input.addEventListener('blur', commit);
      input.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
        if (ev.key === 'Escape') { done = true; renderHistory(); }
      });
    });
    list.querySelectorAll('.history-del').forEach((b) => b.onclick = () => {
      if (!window.confirm('删除这条历史对话？本机记录会移除，服务器日志不受影响。')) return;
      const wasCurrent = b.dataset.id === session;
      history = history.filter((x) => x.id !== b.dataset.id);
      if (wasCurrent) {
        session = window.newSession(); messages = [];
        document.getElementById('sess').textContent = session.slice(0, 10);
        log.innerHTML = '<p class="empty">新对话已开始。选一个推荐问题，或直接在下面输入。</p>';
        ensureCurrent();
      }
      flushHistory(); renderHistory();
    });
  }
  function flushHistory() { try { localStorage.setItem(HIST_KEY, JSON.stringify(history)); } catch (e) {} }
  function closeDrawer() { document.getElementById('view-chat').classList.remove('drawer-open'); }
  function openSession(id) {
    if (id === session) { closeDrawer(); return; }
    if (messages.length) saveHistory();
    const h = history.find((x) => x.id === id);
    session = id; messages = h ? (h.messages || []).slice() : [];
    document.getElementById('sess').textContent = session.slice(0, 10);
    log.innerHTML = '';
    messages.forEach((m) => {
      if (m.role === 'user') add('user', renderReply(m.content));
      else { const d = add('bot', renderReply(m.content) + quoteLink(m.content)); bindCite(d); }
    });
    if (!messages.length) log.innerHTML = '<p class="empty">还没有对话。选一个推荐问题开始，或直接在下面输入。</p>';
    closeDrawer();
  }
  function startNewSession() {
    if (messages.length) saveHistory();
    history = history.filter((h) => (h.messages || []).length);   // 顺手清掉之前的空会话
    session = window.newSession(); messages = [];
    document.getElementById('sess').textContent = session.slice(0, 10);
    log.innerHTML = '<p class="empty">新对话已开始。选一个推荐问题，或直接在下面输入。</p>';
    ensureCurrent(); closeDrawer();
    q.focus();
  }
  document.getElementById('histBtn').onclick = () => {
    saveHistory();
    document.getElementById('view-chat').classList.toggle('drawer-open');
  };
  document.getElementById('histClose').onclick = closeDrawer;
  document.getElementById('histNew').onclick = startNewSession;

  if (window.CONFIG) {
    document.getElementById('ver').textContent = CONFIG.VERSION;
    document.getElementById('sess').textContent = session.slice(0, 10);
  }
  ensureCurrent();   // 新会话立即出现在常驻侧栏，不必等到第一次回答
  renderHistory();
  syncEmptyState();

  // ── 视图切换 + 导航滑动块 ───────────────────────
  const topnav = document.getElementById('topnav');
  const slider = document.getElementById('navSlider');
  function moveSlider(btn) {
    if (!btn || !slider) return;
    slider.style.width = btn.offsetWidth + 'px';
    slider.style.transform = 'translateX(' + (btn.offsetLeft - 4) + 'px)';
  }
  function showView(name) {
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
    const btns = [...document.querySelectorAll('.topnav button[data-view]')];
    btns.forEach((b) => {
      const on = b.dataset.view === name;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    moveSlider(btns.find((b) => b.dataset.view === name));
    if (name === 'chat') setTimeout(() => q.focus(), 60);
    if (name === 'intro') { document.getElementById('view-intro').scrollTop = 0; carPlay(); }
    else carStop();   // 离开导引页就停表，避免后台空转
    if (name === 'learn') renderWeekTrack(activeSeries);
  }
  document.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => showView(b.dataset.view));
  document.getElementById('exploreBtn').onclick = () => {
    document.getElementById('view-intro').scrollTo({ top: document.getElementById('preview').offsetTop - 70, behavior: 'smooth' });
  };
  window.addEventListener('resize', () => {
    moveSlider(document.querySelector('.topnav button.active'));
  });
  try {
    const v = new URLSearchParams(location.search).get('view');
    if (v) showView(v); else moveSlider(document.querySelector('.topnav button.active'));
  } catch (e) { moveSlider(document.querySelector('.topnav button.active')); }
  setTimeout(() => moveSlider(document.querySelector('.topnav button.active')), 100);

  // ── 密钥解锁（隐蔽入口）─────────────────────────
  const lockPanel = document.getElementById('lockPanel');
  document.getElementById('navMore').onclick = () => {
    lockPanel.hidden = false;
    setTimeout(() => document.getElementById('lockKey').focus(), 50);
  };
  document.getElementById('lockClose').onclick = () => { lockPanel.hidden = true; };
  lockPanel.onclick = (e) => { if (e.target === lockPanel) lockPanel.hidden = true; };
  // 口令不在前端比对：交给后端 /api/auth，成功后只拿回一枚短期 token，
  // 口令本身既不写进源码，也不留在浏览器里。
  document.getElementById('lockForm').onsubmit = async (e) => {
    e.preventDefault();
    const input = document.getElementById('lockKey');
    const err = document.getElementById('lockErr');
    const btn = e.target.querySelector('button[type="submit"]');
    const code = input.value.trim();
    if (!code) { err.textContent = '请输入访问口令。'; err.hidden = false; return; }
    err.hidden = true;
    if (btn) { btn.disabled = true; btn.textContent = '校验中…'; }
    try {
      await window.authAgent(code);
      input.value = '';
      lockPanel.hidden = true;
      window.location.href = 'eval.html';
    } catch (ex) {
      err.textContent = (ex && ex.message) || '口令不正确，请重试。';
      err.hidden = false;
      input.select();
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '进入'; }
    }
  };

  // ── 系列定义 ────────────────────────────────────
  const SERIES = [
    { id: 'base', name: '基础理论', sub: '学科起源 · 研究方法 · 信号检测', tone: 'orange', icon: '◈', weeks: ['W01', 'W02', 'W03', 'W04'] },
    { id: 'percept', name: '感知与注意', sub: '看哪里 · 找不找得到 · 知道在哪', tone: 'sky', icon: '◎', weeks: ['W05', 'W06', 'W07', 'W08'] },
    { id: 'memory', name: '记忆与负荷', sub: '有限的脑力花在对的地方', tone: 'lilac', icon: '◇', weeks: ['W09', 'W10'] },
    { id: 'ext', name: '拓展专题', sub: '从课程走向文献与实务', tone: 'mint', icon: '✳', weeks: ['X01', 'X02', 'X03', 'X04', 'X05'] },
  ];
  const groupOf = (week) => SERIES.find((s) => s.weeks.includes(week))?.id || 'base';
  let activeSeries = 'base';

  // 导引页系列预览
  document.getElementById('previewGrid').innerHTML = SERIES.map((s) =>
    '<button class="series-tile" type="button" data-series="' + s.id + '" data-tone="' + s.tone + '">' +
    '<span class="badge" aria-hidden="true">' + s.icon + '</span><b>' + s.name + '</b>' +
    '<span class="desc">' + s.sub + '</span><span class="weeks">' + s.weeks.join(' · ') + ' →</span></button>'
  ).join('') +
    '<button class="series-tile" type="button" data-view="lab" data-tone="mint">' +
    '<span class="badge" aria-hidden="true">✳</span><b>动手实验</b><span class="desc">把原理亲手跑一遍</span>' +
    '<span class="weeks">SDT Lab · Attention Lab →</span></button>';
  document.querySelectorAll('.series-tile[data-series]').forEach((b) => b.onclick = () => {
    showView('learn'); selectSeries(b.dataset.series);
  });

  // ── 学习中心：系列 tab + 横向周次 + 专题分栏 ─────
  let read = {};
  try { read = JSON.parse(localStorage.getItem('ztegr_project_read') || '{}'); } catch (e) { read = {}; }
  function saveRead() { try { localStorage.setItem('ztegr_project_read', JSON.stringify(read)); } catch (e) {} }

  document.getElementById('seriesTabs').innerHTML = SERIES.map((s) =>
    '<button class="series-tab' + (s.id === activeSeries ? ' active' : '') + '" type="button" data-series="' + s.id + '" data-tone="' + s.tone + '" role="tab">' +
    '<span class="badge" aria-hidden="true">' + s.icon + '</span>' +
    '<span class="tt"><b>' + s.name + '</b><small>' + s.sub + '</small></span>' +
    '<span class="num">' + s.weeks.length + ' 周</span></button>'
  ).join('');
  document.querySelectorAll('.series-tab').forEach((b) => b.onclick = () => selectSeries(b.dataset.series));

  function selectSeries(id) {
    activeSeries = id;
    document.querySelectorAll('.series-tab').forEach((b) => b.classList.toggle('active', b.dataset.series === id));
    document.getElementById('deepCard').style.display = id === 'base' ? '' : 'none';
    renderWeekTrack(id);
  }

  function renderWeekTrack(id) {
    const track = document.getElementById('weekTrack');
    const card = (window.KNOWLEDGE_CARDS || []).find((c) => c.week === id.replace('series-', ''));
    // 参数可能是 series id 或单张卡（检索跳转用）；正常情况按系列渲染
    const series = SERIES.find((s) => s.id === id);
    if (!series) return;
    track.innerHTML = series.weeks.map((week) => {
      const c = (window.KNOWLEDGE_CARDS || []).find((x) => x.week === week);
      if (!c) return '';
      const keywords = c.concepts.map((k) =>
        '<button class="kw-chip" type="button" data-week="' + week + '" data-topic="' + esc(k.t) + '">' + esc(k.t) + '</button>'
      ).join('');
      return '<article class="week-card' + (read['week-' + week] ? ' open' : '') + '" id="week-' + week + '">' +
        '<button class="head" type="button" aria-expanded="' + (read['week-' + week] ? 'true' : 'false') + '">' +
        '<span class="wk">' + week + '</span><span class="tt"><b>' + esc(c.title) + '</b><small>' + esc(c.subtitle) + '</small></span>' +
        '<span class="chev" aria-hidden="true">›</span></button>' +
        '<div class="body"><div class="kw-count">本周 <b>' + c.concepts.length + '</b> 张知识卡 · 点关键词查看</div>' +
        '<div class="kw-list">' + keywords + '</div>' +
        '<div class="foot">' + esc(c.status) + '</div></div></article>';
    }).join('');
    track.querySelectorAll('.week-card > .head').forEach((b) => b.onclick = () => {
      const el = b.closest('.week-card'); const open = el.classList.toggle('open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      read['week-' + el.id.replace('week-', '')] = open; saveRead();
    });
    track.querySelectorAll('.kw-chip').forEach((b) => b.onclick = () => openCard(b.dataset.week, b.dataset.topic));
    // 换系列后卡片数变了：立刻重算是否溢出（隐藏状态下 clientWidth 为 0，等一帧再补一次）
    syncWeekNav();
    requestAnimationFrame(syncWeekNav);
  }

  // 知识卡详情弹层
  const cardModal = document.getElementById('cardModal');
  let modalQuestion = '';

  // 课件原页大图（出处截图）
  const shotZoom = document.getElementById('shotZoom');
  const shotZoomImg = document.getElementById('shotZoomImg');
  const shotZoomCap = document.getElementById('shotZoomCap');
  function openShot(src, cap) {
    if (!src) return;
    shotZoomImg.src = src;
    shotZoomImg.alt = cap || '课件原页截图';
    shotZoomCap.textContent = cap || '';
    shotZoom.hidden = false;
    setTimeout(() => document.getElementById('shotZoomClose').focus(), 40);
  }
  function closeShot() { shotZoom.hidden = true; shotZoomImg.src = ''; }
  document.getElementById('shotZoomClose').onclick = closeShot;
  shotZoom.onclick = (e) => { if (e.target === shotZoom || e.target === shotZoomImg) closeShot(); };

  function openCard(week, topic) {
    const c = (window.KNOWLEDGE_CARDS || []).find((x) => x.week === week);
    if (!c) return;
    const k = c.concepts.find((x) => x.t === topic) || c.concepts[0];
    document.getElementById('modalWeek').textContent = c.week + ' · ' + c.title;
    document.getElementById('modalTitle').textContent = k.t;
    document.getElementById('modalDef').innerHTML = defHTML(k, false);
    document.getElementById('modalEg').textContent = '例：' + k.e;
    document.getElementById('modalSrc').textContent = '课程原文 · ' + k.s + '（' + c.status + '）';

    // 有课件原页时显示截图，点击放大
    const shotBox = document.getElementById('modalShot');
    const shotImg = document.getElementById('modalShotImg');
    const shotCap = document.getElementById('modalShotCap');
    if (k.shot) {
      shotImg.src = k.shot;
      shotImg.alt = c.week + ' 课件 ' + (k.pg || '') + ' 原页截图';
      shotCap.textContent = '课件原页 · ' + c.week + ' ' + (k.pg || '') + '（点击放大）';
      shotImg.onclick = () => openShot(k.shot, c.week + ' ' + (k.pg || '') + ' · ' + k.t);
      shotBox.hidden = false;
    } else {
      shotImg.onclick = null;
      shotImg.removeAttribute('src');
      shotBox.hidden = true;
    }

    modalQuestion = '请用生活例子讲讲「' + k.t + '」' + (k.d ? '——' + k.d : '');
    cardModal.hidden = false;
    setTimeout(() => document.getElementById('modalClose').focus(), 50);
  }
  document.getElementById('modalClose').onclick = () => { cardModal.hidden = true; };
  cardModal.onclick = (e) => { if (e.target === cardModal) cardModal.hidden = true; };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!shotZoom.hidden) { closeShot(); return; }
    if (!cardModal.hidden) cardModal.hidden = true;
  });
  document.getElementById('modalAsk').onclick = () => {
    cardModal.hidden = true; showView('chat'); ask(modalQuestion);
  };

  // ── 导引页精选知识卡轮播 ───────────────────────
  // 全部知识卡（15 张周卡下的每个概念都是一张知识卡）进入候选池，
  // 每次打开网页洗牌后随机取 6 张；点任意一张直接进入该知识卡详情。
  const carTrack = document.getElementById('carTrack');
  const carDots = document.getElementById('carDots');
  const carCount = document.getElementById('carCount');
  const pool = [];
  (window.KNOWLEDGE_CARDS || []).forEach((c) => {
    (c.concepts || []).forEach((k) => {
      pool.push({ week: c.week, topic: k.t, kind: c.subtitle || c.title, card: c, k: k });
    });
  });
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
  }
  const featured = pool.slice(0, 6);
  const carTotal = document.getElementById('carTotal');
  if (carTotal) carTotal.textContent = '共 ' + pool.length + ' 张 · 每次随机 6 张';
  carTrack.innerHTML = featured.map((f) =>
    '<div class="car-slide" role="button" tabindex="0" data-week="' + esc(f.week) + '" data-topic="' + esc(f.k.t) + '">' +
    '<div class="car-top"><span class="car-week">' + esc(f.week) + '</span>' +
    '<span class="car-kind">' + esc(f.kind) + ' · ' + esc(f.card.title) + '</span></div>' +
    '<h4>' + esc(f.k.t) + '</h4><p>' + esc(f.k.d) + '</p>' +
    '<div class="car-eg">' + esc(f.k.e) + '</div>' +
    '<div class="car-go">点击学习这张卡 →</div></div>'
  ).join('');
  carDots.innerHTML = featured.map((_, i) =>
    '<button type="button" data-i="' + i + '" aria-label="第 ' + (i + 1) + ' 张"></button>').join('');
  let carIdx = 0;
  const carToggle = document.getElementById('carToggle');
  const CAR_PAUSED_KEY = 'ztegr_carousel_paused';
  const mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  // 系统开启「减少动态效果」时默认停播，并且不再自动恢复；否则沿用上次选择
  let carPaused = !!(mqReduce && mqReduce.matches);
  if (!carPaused) { try { carPaused = localStorage.getItem(CAR_PAUSED_KEY) === '1'; } catch (e) {} }
  function carSyncToggle() {
    if (!carToggle) return;
    carToggle.textContent = carPaused ? '▶' : '❚❚';
    carToggle.setAttribute('aria-pressed', carPaused ? 'true' : 'false');
    const label = carPaused ? '继续自动播放' : '暂停自动播放';
    carToggle.setAttribute('aria-label', label);
    carToggle.title = label;
  }
  function carShow(i) {
    if (!featured.length) return;
    carIdx = (i + featured.length) % featured.length;
    carTrack.style.transform = 'translateX(-' + (carIdx * 100) + '%)';
    carCount.textContent = (carIdx + 1) + ' / ' + featured.length;
    carDots.querySelectorAll('button').forEach((b, j) => b.classList.toggle('active', j === carIdx));
  }
  function carStop() { if (carTimer) { clearInterval(carTimer); carTimer = null; } }
  function carPlay() {
    carStop();
    if (carPaused || !carReady || carHover || document.hidden || featured.length < 2) return;
    if (!document.getElementById('view-intro').classList.contains('active')) return;
    carTimer = setInterval(() => carShow(carIdx + 1), 4800);
  }
  function carSetPaused(p) {
    carPaused = p;
    try { localStorage.setItem(CAR_PAUSED_KEY, p ? '1' : '0'); } catch (e) {}
    carSyncToggle();
    if (p) carStop(); else carPlay();
  }
  if (carToggle) carToggle.onclick = () => carSetPaused(!carPaused);
  if (mqReduce && mqReduce.addEventListener) {
    mqReduce.addEventListener('change', (e) => {
      if (e.matches) { carPaused = true; carStop(); carSyncToggle(); }
    });
  }
  document.getElementById('carPrev').onclick = () => { carShow(carIdx - 1); carPlay(); };
  document.getElementById('carNext').onclick = () => { carShow(carIdx + 1); carPlay(); };
  carDots.querySelectorAll('button').forEach((b) => b.onclick = () => { carShow(+b.dataset.i); carPlay(); });
  carTrack.querySelectorAll('.car-slide').forEach((s) => {
    const go = () => { carStop(); showView('learn'); selectSeries(groupOf(s.dataset.week)); openCard(s.dataset.week, s.dataset.topic); };
    s.onclick = go;
    s.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
  });
  const carViewport = document.getElementById('carViewport');
  carViewport.addEventListener('mouseenter', () => { carHover = true; carStop(); });
  carViewport.addEventListener('mouseleave', () => { carHover = false; carPlay(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) carStop(); else carPlay(); });
  carReady = true;
  carSyncToggle(); carShow(0); carPlay();

  selectSeries('base');

  // 课程主线六环节
  const PATH = [
    { n: '01', name: '感觉与知觉', wk: 'W01 · W07', series: 'base' },
    { n: '02', name: '注意选择', wk: 'W05', series: 'percept' },
    { n: '03', name: '搜索与判断', wk: 'W03–04 · W06', series: 'base' },
    { n: '04', name: '记忆与负荷', wk: 'W09–10', series: 'memory' },
    { n: '05', name: '决策与反应', wk: 'W11–12（拓展）', series: 'memory' },
    { n: '06', name: '自动化与 AI', wk: 'X01 · X05', series: 'ext' },
  ];
  document.getElementById('pathFlow').innerHTML = PATH.map((p) =>
    '<button class="path-step" type="button" data-series="' + p.series + '">' +
    '<span class="n">' + p.n + '</span><b>' + p.name + '</b><span>' + p.wk + '</span></button>'
  ).join('');
  document.querySelectorAll('.path-step').forEach((b) => b.onclick = () => {
    selectSeries(b.dataset.series);
    document.getElementById('weekTrack').scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  // ── 相关资源（期刊 / 学会 / 公开课程 / 工具）──────────
  // 数据在 knowledge.js 的 window.LINKS，与 X02「权威学会与期刊」知识卡同源，
  // 卡里讲「去哪里找可信研究」，这里给能点的入口；没有数据就整块不渲染。
  (function renderLinks() {
    const box = document.getElementById('resGroups');
    const groups = window.LINKS || [];
    if (!box) return;
    if (!groups.length) { const b = document.getElementById('resBlock'); if (b) b.hidden = true; return; }
    box.innerHTML = groups.map((g) =>
      '<section class="res-group" data-tone="' + esc(g.tone || 'orange') + '" data-count="' + g.items.length + '">' +
      '<h4><span class="dot" aria-hidden="true"></span><span class="tt">' + esc(g.title) + '</span>' +
      (g.note ? '<small>' + esc(g.note) + '</small>' : '') + '</h4>' +
      '<div class="res-grid">' + g.items.map((it) =>
        '<a class="res-card" href="' + esc(it.href) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="go" aria-hidden="true">↗</span>' +
        '<b>' + esc(it.name) + '</b>' +
        '<span>' + esc(it.desc) + '</span>' +
        (it.meta ? '<em>' + esc(it.meta) + '</em>' : '') +
        '</a>'
      ).join('') + '</div></section>'
    ).join('');
  })();

  // ── 检索 ────────────────────────────────────────
  function doSearch() {
    const kw = document.getElementById('searchInput').value.trim().toLowerCase();
    const box = document.getElementById('searchResult');
    if (!kw) { box.hidden = true; return; }
    const hits = (window.KNOWLEDGE_CARDS || []).flatMap((c) =>
      c.concepts.filter((k) => (k.t + k.d + k.e).toLowerCase().includes(kw)).map((k) => ({ card: c, c: k }))
    );
    if (!hits.length) {
      box.hidden = false;
      box.innerHTML = '<h3>没有找到「' + esc(kw) + '」</h3><p>试试更短的词：d′、SEEV、变化盲、认知负荷、参照系。</p>';
      return;
    }
    box.hidden = false;
    box.innerHTML = '<h3>检索「' + esc(kw) + '」· ' + hits.length + ' 条</h3><p>点结果直接跳到对应周次与专题。</p>' +
      '<div class="hit-list">' + hits.map((h) =>
        '<button class="hit" type="button" data-week="' + h.card.week + '" data-topic="' + esc(h.c.t) + '">' +
        '<b>' + h.card.week + ' · ' + esc(h.c.t) + '</b><span>' + defHTML(h.c, true) + '</span></button>'
      ).join('') + '</div>';
    box.querySelectorAll('.hit').forEach((b) => b.onclick = () => openCard(b.dataset.week, b.dataset.topic));
  }
  document.getElementById('searchBtn').onclick = doSearch;
  document.getElementById('searchInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });

  // ── 对话 ────────────────────────────────────────
  function add(cls, html, meta) {
    const empty = log.querySelector('.empty'); if (empty) empty.remove();
    const d = document.createElement('div'); d.className = 'msg ' + cls;
    d.innerHTML = html + (meta ? '<div class="meta">' + meta + '</div>' : '');
    log.appendChild(d); log.scrollTop = log.scrollHeight; chatScroll.scrollTop = chatScroll.scrollHeight;
    return d;
  }
  // 出处附注：先拿回答里已有的『引文』去匹配知识卡原句；匹配不到再按周次，
  // 在该周卡里挑「标题真的出现在回答里」的概念，最后才回退到该周第一条。
  // 回答已写「课程里这样说 / 拓展资料里这样说」时不再重复追加，避免张冠李戴。
  function quoteLink(text) {
    const s = String(text || '');
    const cards = window.KNOWLEDGE_CARDS || [];
    if (!cards.length) return '';
    // 回答自己已经写了引文句时，不重复追加引文，但仍然给「卡片 + 原页截图」入口
    const selfCited = /课程里这样说|拓展资料里这样说|教材里这样说/.test(s);
    const norm = (x) => String(x || '').replace(/[\s，。、；：「」『』（）()]/g, '');
    const quote = s.match(/『([^』]{6,160})』/);
    let hit = null;
    if (quote) {
      const q = norm(quote[1]);
      const probe = q.slice(0, 14);
      hit = cards.flatMap((c) => (c.concepts || []).map((k) => ({ c, k })))
        .find(({ k }) => { const d = norm(k.d); return d.includes(probe) || q.includes(d.slice(0, 14)); });
    }
    if (!hit) {
      const mw = s.match(/W\s?0?([1-9]|10)\b/i);
      const mx = s.match(/X0?([1-5])\b/i);
      let week = '';
      if (mw) week = 'W' + mw[0].replace(/[^0-9]/g, '').padStart(2, '0');
      else if (mx) week = 'X0' + mx[1];
      if (!week) return '';
      const card = cards.find((c) => c.week === week);
      if (!card || !card.concepts || !card.concepts.length) return '';
      const k = card.concepts.find((x) => s.includes(x.t)) || card.concepts[0];
      hit = { c: card, k };
    }
    const week = hit.c.week;
    const prefix = /^X/i.test(week) ? '拓展资料里这样说' : '课程里这样说';
    // 有课件原页时，出处后面直接给一个「查看原页截图」入口
    const shot = hit.k.shot
      ? ' <a href="#" class="shot-link" data-shot="' + esc(hit.k.shot) +
        '" data-shotcap="' + esc(week + ' ' + (hit.k.pg || '') + ' · ' + hit.k.t) + '">查看原页截图</a>'
      : '';
    const cite = ' <a href="#" data-cite="' + esc(week) + '">→ ' + esc(week) + ' ' + esc(hit.k.t) + '</a>';
    if (selfCited) {
      return '<span class="quote quote-lite">出处' + cite + shot + '</span>';
    }
    return '<span class="quote">' + prefix + '：『' + defHTML(hit.k, true) + '』' + cite + shot + '</span>';
  }
  function bindCite(root) {
    root.querySelectorAll('[data-cite]').forEach((a) => a.onclick = (e) => {
      e.preventDefault(); showView('learn'); selectSeries(groupOf(a.dataset.cite));
      const card = document.getElementById('week-' + a.dataset.cite);
      if (card) { card.classList.add('open'); setTimeout(() => card.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80); }
    });
    root.querySelectorAll('[data-shot]').forEach((a) => a.onclick = (e) => {
      e.preventDefault();
      openShot(a.dataset.shot, a.dataset.shotcap || '');
    });
  }
  async function ask(text, isRetry) {
    text = String(text || '').trim();
    if (!text || busy) return;
    lastQuestion = text; busy = true;
    messages.push({ role: 'user', content: text });
    if (!isRetry) add('user', renderReply(text));
    saveHistory();   // 提问发出即刷新侧栏标题与时间，不等回答
    const wait = add('bot', '<span class="thinking">思考中<span class="dots"></span></span>');
    send.disabled = true;
    try {
      const r = await askAgent(messages, { session });
      messages.push({ role: 'assistant', content: r.reply });
      wait.innerHTML = renderReply(r.reply) + quoteLink(r.reply) +
        '<div class="meta">' + (r.latency_ms / 1000).toFixed(1) + ' 秒 · 今日剩余 ' + r.quota.calls_left + ' 次</div>';
      bindCite(wait);
      saveHistory();
    } catch (e) {
      messages.pop();
      saveHistory();
      wait.className = 'msg err';
      const isFetch = /failed to fetch|networkerror|load failed/i.test(e.message);
      wait.innerHTML = '<b>出错了：</b>' + esc(e.message) +
        (isFetch ? '<div class="err-help">fetch 被浏览器拦下。请试「重试」；仍失败则双击 <code>serve.cmd</code>，访问 <code>http://localhost:8080</code>。</div>' : '');
      const retry = document.createElement('button');
      retry.className = 'retry'; retry.type = 'button'; retry.textContent = '重试';
      retry.onclick = () => { wait.remove(); ask(lastQuestion, true); };
      wait.appendChild(retry);
    } finally { busy = false; send.disabled = false; q.focus(); }
  }
  document.getElementById('f').onsubmit = (e) => { e.preventDefault(); const t = q.value; q.value = ''; ask(t); };
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); document.getElementById('f').requestSubmit(); } });
  document.querySelectorAll('.chip, .deep .ask').forEach((b) => b.onclick = () => { showView('chat'); ask(b.dataset.q); });

  // ── 在线实验：打开方式选择 + 实验说明 ─────────────
  const frameWrap = document.getElementById('labFrameWrap');
  const labGuide = document.getElementById('labGuide');
  const sdtOpen = document.getElementById('sdtOpen');
  let sdtOpener = null, guideOpener = null;

  // 说明内容按实验文档整理：SDT 取自 labs/sdt-lab.html 的「怎么玩」，
  // Attention 取自 E:/Attention Lab/README.md 的「实验设计」与「运行方法」。
  const LAB_GUIDES = {
    sdt: {
      kind: 'SDT 探测实验室',
      title: '怎么玩：先把标准放对，再谈辨别力',
      meta: ['约 8–15 分钟', '20 / 100 试次', '键盘 Y / N'],
      lead: '每次只凭屏幕给出的「证据」判断有没有信号；结算会把辨别力 d′ 与判断标准 β / C 分开，正好对应课上那张 2×2 表。',
      steps: [
        '<b>选场景。</b>雷达回波、法律证据、工业探伤三种场景的代价结构不同——先看清「漏报」和「虚报」哪个更贵。',
        '<b>定参数。</b>20 试次适合快速体验，100 试次估计更稳；还可以调信号先验 P(S)（0.1 / 0.5 / 0.9）和难度（极易到极难，对应不同 d′）。',
        '<b>逐次判断。</b>每次只看到证据，按 <b>Y</b> 表示「有信号」、<b>N</b> 表示「无信号」，也可以直接点按钮。',
        '<b>看结算。</b>给出击中 / 漏报 / 虚报 / 正确拒斥的计数，以及 P(Hit)、P(FA)、d′、β、C、正确率、AUC 和本轮 ROC。',
        '<b>回到理论。</b>在「理论演示」里拖动判断标准、调节 d′，看两个分布、各项指标与 ROC 如何联动。'
      ],
      tip: '<b>想比较标准的影响：</b>固定场景、难度与先验，只改变自己的回答倾向。别只看正确率——全说「有」的人正确率恰好等于信号先验，但 d′ = 0。'
    },
    attn: {
      kind: 'Attention Lab',
      title: '三个注意范式，按指导语逐项完成',
      meta: ['约 15–25 分钟', '三个实验', '可选摄像头眼动'],
      lead: '三个经典范式各自独立，按屏幕指导语操作即可；勾选眼动会先做九点校准，视频不出本机。',
      steps: [
        '<b>知情同意。</b>打开后先读说明并同意，填一个昵称（可匿名）；系统会自动生成 8 位被试码，之后用它匹配数据。',
        '<b>视觉搜索。</b>判断目标 T 有没有出现：<b>有按 F，无按 J</b>。有的试次靠颜色一眼看出，有的要把颜色和朝向结合起来找。',
        '<b>Stroop。</b>忽略字义，只按字的显示颜色作答：<b>红 F、绿 G、蓝 H</b>。',
        '<b>返回抑制。</b>盯住中央「+」，框闪过后圆点出现就<b>按空格</b>；有些试次没有圆点，不要抢按。',
        '<b>眼动（可选）。</b>勾选「启用摄像头眼动追踪」后先做九点校准，约 1–2 分钟，通过才进入实验。',
        '<b>看结果。</b>完成后可看自己的效应量、文献对照和「你 vs 全体被试」，也能导出 CSV。'
      ],
      tip: '<b>建议用电脑</b>（Chrome / Edge），关掉占资源的程序，保持安静、坐姿稳定；每个实验开始前都有练习，先读懂指导语再开始。'
    }
  };

  function openOverlay(el, focusEl) {
    el.hidden = false;
    if (focusEl) setTimeout(() => focusEl.focus(), 40);
  }
  function closeTo(el, opener) {
    el.hidden = true;
    if (opener) opener.focus();
  }

  document.querySelectorAll('[data-lab]').forEach((b) => b.onclick = () => {
    sdtOpener = b;
    openOverlay(sdtOpen, document.getElementById('sdtInSite'));
  });
  document.getElementById('sdtOpenClose').onclick = () => closeTo(sdtOpen, sdtOpener);
  document.getElementById('sdtInSite').onclick = () => {
    sdtOpen.hidden = true;
    document.getElementById('labFrame').src = 'labs/sdt-lab.html';
    frameWrap.hidden = false;
    frameWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  document.getElementById('sdtNewTab').onclick = () => {
    sdtOpen.hidden = true;
    window.open('labs/sdt-lab.html', '_blank', 'noopener');
    if (sdtOpener) sdtOpener.focus();
  };

  document.querySelectorAll('[data-guide]').forEach((b) => b.onclick = () => {
    const g = LAB_GUIDES[b.dataset.guide];
    if (!g) return;
    guideOpener = b;
    document.getElementById('guideKind').textContent = g.kind;
    document.getElementById('guideTitle').textContent = g.title;
    document.getElementById('guideMeta').innerHTML = g.meta.map((m) => '<span>' + esc(m) + '</span>').join('');
    document.getElementById('guideLead').textContent = g.lead;
    document.getElementById('guideSteps').innerHTML = g.steps.map((s) => '<li>' + s + '</li>').join('');
    document.getElementById('guideTip').innerHTML = g.tip;
    openOverlay(labGuide, document.getElementById('guideClose'));
  });
  document.getElementById('guideClose').onclick = () => closeTo(labGuide, guideOpener);

  [sdtOpen, labGuide].forEach((m) => m.addEventListener('click', (e) => {
    if (e.target === m) m.hidden = true;
  }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!sdtOpen.hidden) closeTo(sdtOpen, sdtOpener);
    if (!labGuide.hidden) closeTo(labGuide, guideOpener);
  });

  document.getElementById('closeLab').onclick = () => { frameWrap.hidden = true; document.getElementById('labFrame').src = 'about:blank'; };
})();
