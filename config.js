// 作业三 · 运行配置
// 这个文件会随 GitHub Pages 公开，所以：不放密钥，也不放课程项目码。
// 项目码与测试台口令都只存在 server/ 的后端环境变量里（见 server/README.md）。

(function () {
  // 后端部署在 Netlify（Cloudflare workers.dev 在国内被 DNS 污染，不可用）。
  // 部署完成后把这里换成你的站点地址，例如 https://eng-agent.netlify.app
  var PROD_API = 'https://eng-agent.netlify.app';

  var host = location.hostname;
  var isLocalServer = location.protocol !== 'file:' && (host === 'localhost' || host === '127.0.0.1');
  // Netlify 同时托管前端与函数，属于同源，不需要跨域地址
  var isNetlify = /(^|\.)netlify\.app$/i.test(host);

  window.CONFIG = {
    // 双击 index.html（file://）→ 直接走线上后端，不需要先启动本地服务，clone 下来就能对话
    // 本机 localhost:8787 → 由 server/dev-server.js 同源提供接口，留空
    // Netlify → 前后端同源，留空
    // GitHub Pages → 走 Netlify 上的后端，前端不再直连课程代理，也就看不到项目码
    API_BASE: (isLocalServer || isNetlify) ? '' : PROD_API,
    NAME: '智探工程',
    VERSION: 'v9',          // v9：正文公式单独成行（整行反引号 → .fm 公式带）+ 学习中心资源区；2026-12-08 已用该版重跑 15 题（10/10、红队 5/5，日志 662–676）
    USE_RETRIEVAL: true,    // true 按问题只拼相关卡（加分项）；false 拼全部卡
    TEMPERATURE: 0.3,       // 0–1.5：越低越稳定，答知识题建议 0.2–0.5
    MAX_TOKENS: 1200,       // 单次回答上限（≤ 2000）
    KEEP_TURNS: 6,          // 多轮对话只把最近 6 轮发给模型（记忆窗口）
  };
})();
