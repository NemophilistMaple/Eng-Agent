# 后端代理（server/）

## 1. 为什么需要它

原来的链路是「浏览器 → 课程代理」，有两个硬伤：

| 问题 | 原因 | 后果 |
|---|---|---|
| 课程项目码公开 | `config.js` 里写着 `project: 'P3HGHC'`，请求体里也能看到 | 任何人拿到就能调用你的项目额度（200 次 / 60 万 token 每天），额度和日志都被别人用掉 |
| 测试台口令形同虚设 | `app.js` 里做明文字符串比较，`eval.html` 本身是公开静态文件 | 改地址就能进，源码里也直接能搜到口令 |

现在的链路：

```
浏览器 ──► 你自己的 Worker（持有 PROJECT_CODE / ACCESS_CODE）
              └──► 课程代理 /api/hw3/chat
```

浏览器只知道 Worker 地址；抓包只能看到 `{system, messages, ...}`，**没有项目码**。
口令只用于换一枚 12 小时有效的 HMAC 令牌，口令本身不下发、不写进页面、不落盘。

## 2. 目录

| 文件 | 作用 |
|---|---|
| `worker.js` | 接口实现。Web 标准写法，Cloudflare Workers / Deno Deploy / 本地 Node 都能跑 |
| `dev-server.js` | 本地一体机：同时托管静态文件与接口，零依赖 |
| `build-tests.js` | 把 `tests.js` 转成 `tests.json`（含参考答案，不放进公开仓库） |
| `wrangler.toml` | Cloudflare 部署配置（非机密变量写这里） |
| `.dev.vars.example` | 本地机密模板，复制成 `.dev.vars` 后填值 |

## 3. 本地跑起来

```bash
cd server
cp .dev.vars.example .dev.vars    # Windows: copy .dev.vars.example .dev.vars
node build-tests.js               # 生成 tests.json
node dev-server.js                # 打开 http://127.0.0.1:8787
```

`.dev.vars` 里五项：

```ini
UPSTREAM=https://attention-lab-production.up.railway.app
PROJECT_CODE=课程 6 位项目码
ACCESS_CODE=你自己定的口令
TOKEN_SECRET=随机长串（48 位以上）
TESTS_JSON=tests.json
```

启动后终端会打印每项是否就绪（只显示「已配置」，不打印值）。
所以本地以后不需要再开 `python -m http.server`，也没有跨域问题。

## 4. 部署到 Cloudflare Workers（备用）

> ⚠ **国内网络注意**：`*.workers.dev` 已被 DNS 污染（实测解析到 Facebook 的 IP，直连与代理均不可达）。
> Worker 本身部署成功也打不开，所以**正式部署请用第 4.5 节的 Netlify**，本节仅在你挂了代理、或以后有自定义域名时使用。

### 方式 A：控制台粘贴（最快）

1. 打开 Cloudflare Dashboard → Workers & Pages → Create → Worker；
2. 把 `worker.js` 全文粘进编辑器，Deploy；
3. 进入 Settings → Variables and Secrets，逐个添加（点 **Encrypt**）：

| 名称 | 值 | 备注 |
|---|---|---|
| `UPSTREAM` | `https://attention-lab-production.up.railway.app` | 课程代理根地址 |
| `PROJECT_CODE` | 你的 6 位项目码 | **加密** |
| `ACCESS_CODE` | 自己定的口令 | **加密**，别再用旧口令 |
| `TOKEN_SECRET` | 随机长串 | **加密**，`openssl rand -hex 24` 生成 |
| `ALLOWED_ORIGINS` | `https://nemophilistmaple.github.io` | 多个用逗号分隔 |
| `TESTS_JSON` | `tests.json` 的内容 | 若超长度限制，改用下面的 KV |

4. 访问 `https://<你的子域>.workers.dev/api/health`，应返回
   `{"ok":true,"upstream":"set","project":"set","access":"set","secret":"set",...}`。

### 方式 B：KV 存测试集（推荐，避免变量长度限制）

1. 创建 KV namespace `eng-agent-tests`；
2. 添加 binding：变量名 `TESTS`，选中该 namespace；
3. 上传数据（CLI）：`npx wrangler kv key put --binding=TESTS tests --path=tests.json`
   或控制台里新增 key `tests`，值粘贴 `tests.json` 内容；
4. `/api/health` 的 `tests` 字段会变成 `kv`。

### 部署完改一处前端

`config.js`：

```js
var PROD_API = 'https://eng-agent-proxy.你的子域.workers.dev';
```

本地（`localhost` / `127.0.0.1` / 双击文件）会自动走 `dev-server`，不需要改这里。

## 4.5 部署到 Netlify（推荐，国内可访问）

代码已经在仓库里备好，不用改 `worker.js`：

| 文件 | 作用 |
|---|---|
| `netlify/functions/api.mjs` | 适配层，把 `/api/*` 的 Request 原样转给 `server/worker.js` |
| `netlify.toml` | 发布目录、函数目录、26 秒超时、`/api/*` 重写、`no-store` |

### 步骤

1. 打开 https://app.netlify.com → **Sign up / Log in with GitHub**（只授权读仓库即可）；
2. **Add new site → Import an existing project → GitHub** → 选 `NemophilistMaple/Eng-Agent`；
3. 构建设置会被 `netlify.toml` 接管，直接 **Deploy**（不需要填 build command）；
4. 部署完成后，Site configuration → **Environment variables** → Add a variable，加这四个（Scope 选 Functions）：

| 名称 | 值 | 备注 |
|---|---|---|
| `UPSTREAM` | `https://attention-lab-production.up.railway.app` | 课程代理根地址 |
| `PROJECT_CODE` | 你的 6 位项目码 | 只能是这个值，前端已不含它 |
| `ACCESS_CODE` | 你自己定的新口令 | 别再沿用旧的 `EngAgent` |
| `TOKEN_SECRET` | 随机 48 位以上 | `openssl rand -hex 24` 或随便敲一串 |

可选：`ALLOWED_ORIGINS` 填 `https://nemophilistmaple.github.io,https://<你的站点>.netlify.app`（逗号分隔，只允许这两个来源调接口）。

5. **Deploys → Trigger deploy → Clear cache and deploy site**（环境变量在下次部署才对函数生效）；
6. 访问 `https://<你的站点>.netlify.app/api/health`，应返回
   `{"ok":true,"upstream":"set","project":"set","access":"set","secret":"set",...}`；
7. 把站点名改成好记的：Site configuration → **Change site name**，例如 `eng-agent-psy`；
8. 回填 `config.js` 的 `PROD_API = 'https://eng-agent-psy.netlify.app'` 并推送。

### 两个入口都能用

- 打开 `https://eng-agent-psy.netlify.app`：前后端同源，`config.js` 检测到 `netlify.app` 会自动把 `API_BASE` 留空，**不需要 CORS**；
- 打开 `https://nemophilistmaple.github.io/Eng-Agent/`：走 `PROD_API` 跨域调用，需要 `ALLOWED_ORIGINS` 里有这个来源。

### 注意

- 免费额度：函数 125k 次调用/月、300 分钟运行时长/月，本项目用量远低于上限；
- 免费站点同步函数上限 26 秒（已在 `netlify.toml` 写死），课程代理一次回答通常 5–15 秒，够用；
- `TESTS_JSON` 不用配：前端 `eval.html` 优先读仓库里的 `tests.js`，只有它缺失时才走 `/api/tests`。

## 5. 接口

| 方法 | 路径 | 鉴权 | 说明 |
|---|---|---|---|
| GET | `/api/health` | 无 | 只返回「哪几项已配置」，不含任何值 |
| POST | `/api/auth` | 口令 | `{code}` → `{ok, token, exp}`；错口令固定延迟 300 ms |
| POST | `/api/chat` | 无（受 Origin 白名单限制） | 透传对话，服务端注入 `project` |
| POST | `/api/label` | Bearer token | 给日志打标签 |
| GET | `/api/tests` | Bearer token | 下发测试集（含参考答案） |

令牌格式：`base64url(payload).hmacSHA256(payload)`，密钥是 `TOKEN_SECRET`；
校验签名 + 过期时间，前端无法伪造。

## 6. 安全边界（哪些能防、哪些防不住）

**能防**
- 查看网页源码 / 抓包拿到项目码 —— 项目码只在 Worker 环境变量里；
- 直接打开 `eval.html` 白嫖测试台 —— 没有令牌时只有闸门，题目也不会下发；
- 伪造令牌 —— HMAC 签名 + 过期时间；
- 别的站点盗用你的 Worker —— `ALLOWED_ORIGINS` 白名单（配合浏览器 CORS）。

**防不住**
- 拿到口令的人自己用（口令就是凭证，泄露了就轮换）；
- 用 curl 直接打 `/api/chat`（Origin 可伪造）。要彻底挡住得加 Turnstile 或按 IP 限流，属于额外工程；
- 已经公开在 git 历史里的旧项目码 —— 删掉文件不等于从历史里消失。

## 7. 轮换与应急

| 场景 | 操作 |
|---|---|
| 口令泄露 | 改 `ACCESS_CODE` 重新部署；旧令牌因 `TOKEN_SECRET` 不变仍有效 12 小时，想立刻失效就同时换 `TOKEN_SECRET` |
| 项目码被滥用 | 找老师重置项目码，再改 `PROJECT_CODE` |
| 额度被刷 | 课程代理侧每天 200 次 / 60 万 token 是硬上限；必要时在 Worker 里加 KV 计数限流 |
| 彻底清掉 git 历史里的项目码 | `git filter-repo --path config.js --invert-paths` 后强推，或直接重建仓库 |

## 8. 当前状态（2026-12-07）

- 本地 dev-server 已验证：`/api/health` 五项就绪；`/api/auth` 错口令返回 401「口令不正确」、正确口令签发 92 字符令牌；
  `/api/tests` 无令牌 401、带令牌返回 15 题；`/api/label` 无令牌 401；`/api/chat` 透传正常
  （当时课程侧 `tokens_left: 0`，返回 429「今日额度已用完」，属课程配额，不是本服务问题）。
- 浏览器端已验证：错口令显示后端原文、正确口令写入令牌并跳 `eval.html`；无令牌打开 `eval.html` 只看到闸门，
  有令牌时 K 10 行 / R 5 行正常渲染。
- 线上 Worker 尚未部署：`config.js` 的 `PROD_API` 仍是占位符，填上之前 GitHub Pages 上的对话会提示「后端未配置」。
- 题库仍随站点公开（评分证据）；若要藏起来，把 `tests.js` 移出仓库，`eval.html` 会自动改走 `/api/tests`。
