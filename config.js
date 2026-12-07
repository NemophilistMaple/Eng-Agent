// 作业三 · 配置（公开信息，可以提交到 GitHub）
// ⚠ 这里只能放「项目码」。下载密钥、任何 API key 都不能写进前端代码。
window.CONFIG = {
  LAB: 'https://attention-lab-production.up.railway.app',  // 课程大模型代理所在的服务器
  PROJECT: 'P3HGHC',      // 课程 /hw3 页面给出的 6 位项目码
  NAME: '智探工程',
  VERSION: 'v6',          // 最终版：提示词 / 知识卡 / 交互一起定稿；日志与 CSV 按版本分开
  USE_RETRIEVAL: true,    // true 按问题只拼相关卡（加分项）；false 拼全部卡
  TEMPERATURE: 0.3,       // 0–1.5：越低越稳定，答知识题建议 0.2–0.5
  MAX_TOKENS: 1200,       // 单次回答上限（≤ 2000）
  KEEP_TURNS: 6,          // 多轮对话只把最近 6 轮发给模型（记忆窗口）
};
