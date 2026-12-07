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

// 只挑 worker.js 需要的变量，避免把 Netlify 自己的环境变量一起传进去
const ENV_KEYS = [
  'UPSTREAM',
  'PROJECT_CODE',
  'ACCESS_CODE',
  'TOKEN_SECRET',
  'ALLOWED_ORIGINS',
  'TOKEN_TTL_MS',
  'TESTS_JSON',
];

function pickEnv() {
  const env = {};
  for (const k of ENV_KEYS) {
    const v = process.env[k];
    // 空字符串与纯空白都视为未配置
    if (v !== undefined && String(v).trim() !== '') env[k] = String(v).trim();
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

// 临时诊断：?probe=1 时返回相关环境变量的“名字 + 值长度”，不返回值本身
function probe() {
  const re = /ACCESS|CODE|PASS|SECRET|UPSTREAM|TOKEN/i;
  const names = Object.keys(process.env).filter((k) => re.test(k)).sort();
  const rows = names.map((k) => ({ name: k, len: String(process.env[k] || '').length }));
  const wanted = ['ACCESS_CODE', 'ACCESS_CODE', 'TOKEN_SECRET', 'PROJECT_CODE', 'UPSTREAM'];
  const missing = wanted.filter((k) => process.env[k] === undefined);
  const empty = wanted.filter((k) => process.env[k] !== undefined && String(process.env[k]).trim() === '');
  return { rows, missing, empty };
}

export default async function handler(request) {
  const url = new URL(request.url);
  if (url.pathname === '/api/health' && url.searchParams.get('probe') === '1') {
    return new Response(JSON.stringify(probe(), null, 2), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  return worker.fetch(restorePath(request), pickEnv());
}

// 直接把函数挂到 /api/*（Netlify v2 特性；不生效时由 netlify.toml 的 redirects 兜底）
export const config = { path: '/api/*' };
