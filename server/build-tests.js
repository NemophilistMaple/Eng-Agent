/**
 * 把 tests.js 转成 server/tests.json（供 /api/tests 下发）
 *   node server/build-tests.js
 *
 * 生成的文件不会进仓库：它包含参考答案，只作为服务端资源存在。
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.resolve(HERE, '..', 'tests.js'), 'utf8');

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(src, sandbox);

const tests = sandbox.window.TESTS;
if (!Array.isArray(tests) || !tests.length) {
  console.error('tests.js 里没有找到 window.TESTS，未生成。');
  process.exit(1);
}

const out = path.join(HERE, 'tests.json');
fs.writeFileSync(out, JSON.stringify(tests, null, 1), 'utf8');

const size = (fs.statSync(out).size / 1024).toFixed(1);
console.log(`已生成 server/tests.json：${tests.length} 题 / ${size} KB`);
console.log('部署到 Cloudflare 时，把它作为 TESTS_JSON 环境变量粘贴进去，或本地 .dev.vars 写 TESTS_JSON=tests.json。');
