/**
 * 智探工程 · Netlify Functions 适配层
 *
 * 为什么需要这一层：
 *   workers.dev 在国内被 DNS 污染，Cloudflare Worker 部署好了也打不开；
 *   Netlify Functions v2 原生支持 Web 标准的 Request / Response，
 *   所以这里不重写业务逻辑，只把请求转给 server/worker.js 的 fetch()。
 *
 * 路由：函数用 config.path 直接挂在 /api/*，本层再把路径还原成 /api/*，
 *       因此 worker.js 里的路由判断不用改，前端也不用改。
 */

import worker from '../../server/worker.js';

const PREFIX = '/.netlify/functions/api';

/**
 * 把环境变量名归一化后再匹配。
 *
 * 原因：Netlify 的函数运行时里 process.env 不是普通对象，
 * 用 'NAME' in process.env 会得到 false，按字面量精确取键也不稳定；
 * 只有 Object.keys() 枚举 + 逐键取值是可靠的。
 * 归一化同时容忍大小写差异、多余分隔符与不可见字符。
 */
const ENV_MAP = {
  UPSTREAM: 'UPSTREAM',
  PROJECTCODE: 'PROJECT_CODE',
  ACCESSVJSD: 'ACCESS_CODE',
  ACCESSCODE: 'ACCESS_CODE',
  TOKENSECRET: 'TOKEN_SECRET',
  ALLOWEDORIGINS: 'ALLOWED_ORIGINS',
  TOKENTTLMS: 'TOKEN_TTL_MS',
  TESTSJSON: 'TESTS_JSON',
};

function normalizeKey(k) {
  return String(k).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function pickEnv() {
  const env = {};
  for (const k of Object.keys(process.env)) {
    const canonical = ENV_MAP[normalizeKey(k)];
    if (!canonical) continue;
    const raw = process.env[k];
    const val = raw === undefined || raw === null ? '' : String(raw).trim();
    if (val !== '') env[canonical] = val;
  }
  return env;
}

// 已挂在 /api/* 时原样返回；仍走 /.netlify/functions/api 时还原路径
function restorePath(request) {
  const url = new URL(request.url);
  if (url.pathname !== PREFIX && !url.pathname.startsWith(PREFIX + '/')) return request;
  const path = url.pathname === PREFIX ? '/api' : '/api' + url.pathname.slice(PREFIX.length);
  return new Request(new URL(path + url.search, url.origin), request);
}

export default async function handler(request) {
  return worker.fetch(restorePath(request), pickEnv());
}

// 直接把函数挂到 /api/*（Netlify v2 特性；不生效时由 netlify.toml 的 redirects 兜底）
export const config = { path: '/api/*' };
