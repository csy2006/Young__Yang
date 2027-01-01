# Young__Yang 部署到 Cloudflare（无卡方案：Workers + KV + D1 + 密码登录）

给主 agent 的部署手册。用 Muse 的 Cloudflare 连接器执行：
`/opt/hatch/bin/cloudflare execute --arguments-json '{"code":"async () => { ... }"}'`，
代码里可用 `cloudflare.request({method,path,query,body,contentType})` 与 `accountId`，
body 可传对象（JSON）、字符串、Uint8Array、Blob、FormData。
每步写操作前先查现有资源（幂等），逐项经用户批准后执行。不要打印任何 secret 值。

目标形态：
- Worker 名 `youngyang`，入口 `site/build/index.js`（单文件 ES module，构建产物）
- 静态文件 `site/dist/`（47 个文件、约 3.5 MB）走 Workers Static Assets，binding `ASSETS`
- KV namespace（title 建议 `youngyang-media`），binding `MEDIA`：154 张专题图 + 后台上传 media
- D1 数据库名 `youngyang`，binding `DB`，表 `kv_store`（见 `site/schema.sql`）
- secrets：`ADMIN_PASSWORD`（站主自设）、`SESSION_SECRET`、`PLAYLIST_KEY`（后两者部署时生成长随机串）
- workers.dev 子域名已建：`youngyang-csy`，最终 URL `https://youngyang.youngyang-csy.workers.dev`
- compatibility_date 用 `2026-12-01`（与 wrangler.toml 一致）

本地已验证：`npm run build` 成功；wrangler dev --local 灌 restore 数据后 37 项 curl 全 PASS
（14 页面、content 98、playlist 1094、登录/限流/退出、admin/data version 冲突 409、
未发布图匿名 404、sync-qq 密钥、media 上传与 Range 206/416）。

## ⚠️ 先验证的最大不确定点：assets 上传的鉴权头

Static Assets 文件上传接口要求 `Authorization: Bearer <upload-session JWT>`，
而连接器 `cloudflare.request()` 的文档接口**没有 headers 参数**。
正式部署前先小规模验证：建一个 assets-upload-session（第 4 步 4a），
尝试在 request 里带未文档化的 `headers` 字段上传一桶文件，看是否被接受。
- 若接受：按本文流程走完。
- 若不接受，退路二选一（需用户批准）：
  1. 用户在 Cloudflare 后台建一个 API token（Workers Scripts Edit + KV + D1 权限），
     经安全渠道交给主 agent，用 curl/wrangler 直连 API 完成 assets 上传（其余步骤仍可走连接器）；
  2. 本地 `wrangler deploy`（同样需要 token 或 wrangler login）。
  注意 wrangler.toml 里 KV/D1 的 id 还是占位，退路 2 前先把真实 id 填回去。

## 部署顺序总览

1. 查/建 KV namespace → bulk 灌 154 图
2. 查/建 D1 → 建表 → batch 灌 4 条 JSON
3. （可与 1/2 并行准备）生成 assets manifest
4. assets-upload-session → 分桶上传 → completion JWT（1 小时内用掉）
5. PUT Worker（metadata 含 assets + 全部 bindings + secrets）
6. 启用 workers.dev 路由
7. 逐项复查 + 线上核查清单

---

## 1. KV namespace 与灌图

查已有（幂等）：
```
GET /accounts/{account_id}/storage/kv/namespaces   (query: per_page=100)
→ result[] 里按 title == "youngyang-media" 找 id
```
没有则建：
```
POST /accounts/{account_id}/storage/kv/namespaces
body: {title: "youngyang-media"}
→ result.id 即 namespace_id（binding 用，记下来回填 wrangler.toml）
```
同名已存在会 400，所以必须先查。

Bulk 灌图（154 个 webp，合计约 20 MB 原始 / base64 后约 27 MB，一批够）：
```
PUT /accounts/{account_id}/storage/kv/namespaces/{namespace_id}/bulk
body: [ {key: "prints/v3/001.webp", value: "<base64>", base64: true}, ... ]
→ result.successful_key_count 应为 154；result.unsuccessful_keys 非空则只重试这些
```
上限：单次 ≤10,000 对、整个请求 ≤100 MB、单 value ≤25 MiB（base64 字符串 maxLength 26214400）。
文件来源：`~/workspace/youngyang-cf/restore/prints/v3/*.webp`，key = `prints/v3/<文件名>`。
执行代码需读本地文件转 base64——连接器 execute 里读不到 VM 文件时，
由主 agent 在 VM 上生成 bulk JSON 文件，再把内容分段嵌入 execute 代码，
或改用单 key put 逐个传（154 次调用）：
```
PUT /accounts/{account_id}/storage/kv/namespaces/{namespace_id}/values/{key_name}
body: Uint8Array 原始字节，contentType: "application/octet-stream"（key 需 URL-encode）
```

## 2. D1 建库、建表、灌数据

查已有：
```
GET /accounts/{account_id}/d1/database?name=youngyang → result[0].uuid
```
没有则建：
```
POST /accounts/{account_id}/d1/database
body: {name: "youngyang"}        // 可选 primary_location_hint: "apac"
→ result.uuid 即 database_id（binding 用，记下来回填 wrangler.toml）
```

建表 + 灌 4 条 JSON（同一 endpoint，batch 一次发）：
```
POST /accounts/{account_id}/d1/database/{database_id}/query
body: {batch: [
  {sql: "CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1)"},
  {sql: "INSERT INTO kv_store(key,value,version) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET value=excluded.value, version=kv_store.version+1",
   params: ["content", "<restore/content 全文>"]},
  ... qq-favorites / calendar / social 同理
]}
→ result 数组每项 {success, meta:{changes,...}}，逐项确认 success
```
⚠️ `qq-favorites` 约 105 KB：**必须走 params 绑定**（单字符串上限 2 MB ✅），
绝不能内联拼进 SQL（语句上限 100,000 字节 ❌，本地实测 SQLITE_TOOBIG）。
params 在 spec 里是 `string[]`，JSON 全文正好是字符串。
重跑灌数据会覆盖并 version+1；正式切换后不要再用 restore 覆盖线上数据。

## 3. 生成 assets manifest

遍历 `site/dist/` 全部 47 个文件（html×14、webp×23、js×3、png×2、css/svg/txt/webmanifest/xmp 各 1），
manifest 形状：`{"/相对路径": {hash, size}}`，路径以 `/` 开头（如 `/index.html`、`/gallery/index.html`）。
hash 算法（官方 direct-upload 示例）：`sha256(base64(文件字节) + 扩展名无点).hex().slice(0,32)`，
无扩展名用 `""`。hash 须为 2–32 字符偶数长度十六进制；传完整 64 字符 SHA-256 会 400（error 10304）。
本地生成示例（Node）：
```js
import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path';
const manifest = {}, byHash = {};
for (const f of fs.readdirSync('dist', {recursive:true})) {
  const full = path.join('dist', f);
  if (!fs.statSync(full).isFile()) continue;
  const bytes = fs.readFileSync(full);
  const ext = path.extname(f).slice(1);
  const hash = crypto.createHash('sha256').update(bytes.toString('base64') + ext).digest('hex').slice(0, 32);
  manifest['/' + f.split(path.sep).join('/')] = {hash, size: bytes.length};
  byHash[hash] = {bytes, ext};
}
```

## 4. Static Assets 上传

4a. 建 session（Worker 还不存在时也可建，文档流程如此）：
```
POST /accounts/{account_id}/workers/scripts/youngyang/assets-upload-session
body: {manifest: {...第 3 步的 manifest...}}
→ result.jwt（upload token）、result.buckets（string[][]，每桶一组待传 hash；已去重的不回）
```
每次部署 manifest 都要包含新版本需要的全部文件。

4b. 按桶上传（每桶一个请求）：
```
POST /accounts/{account_id}/workers/assets/upload?base64=true
鉴权: Authorization: Bearer <4a 的 jwt>     ← 见文首风险说明
body: multipart/form-data，字段名 = hash，
      字段值 = 文件内容 base64 字符串，part Content-Type = 文件 MIME
      即 form.append(hash, new Blob([base64String], {type: mime}))
→ 非最后一桶: HTTP 202, result:{}；最后一桶: HTTP 201, result.jwt = completion JWT（有效期 1 小时）
→ buckets 为空数组时：直接拿 4a 的 result.jwt 当 completion JWT
```
MIME 对照：html→text/html、js→text/javascript、css→text/css、webp→image/webp、
png→image/png、svg→image/svg+xml、webmanifest→application/manifest+json、
txt→text/plain、xmp→application/octet-stream。
限制：单文件 ≤25 MiB、免费版每版本 ≤20,000 文件，本站远低于上限。

## 5. 部署 Worker

```
PUT /accounts/{account_id}/workers/scripts/youngyang
body: multipart/form-data
  - metadata part: Blob(JSON, type "application/json")
  - index.js part: Blob(site/build/index.js 内容, type "application/javascript+module")，字段名与文件名均为 index.js
metadata:
{
  "main_module": "index.js",
  "compatibility_date": "2026-12-01",
  "assets": {
    "jwt": "<completion JWT>",
    "config": {"html_handling": "auto-trailing-slash", "not_found_handling": "none"}
  },
  "bindings": [
    {"type":"kv_namespace","name":"MEDIA","namespace_id":"<第1步 id>"},
    {"type":"d1","name":"DB","database_id":"<第2步 uuid>"},
    {"type":"assets","name":"ASSETS"},
    {"type":"secret_text","name":"ADMIN_PASSWORD","text":"<站主自设>"},
    {"type":"secret_text","name":"SESSION_SECRET","text":"<生成长随机串>"},
    {"type":"secret_text","name":"PLAYLIST_KEY","text":"<生成长随机串>"}
  ]
}
→ result.id / result.etag / result.modified_on
```
说明：
- `run_worker_first` 不传：assets 先行、未命中才进 Worker，动态路由与 `/work/p-*` 回退靠未命中进 Worker，本地已按此验证。
- secrets 首选这样随部署一并传（一个版本到位）。也可部署后单独设：
  `PUT .../workers/scripts/youngyang/secrets` body `{name,type:"secret_text",text}`（每次一个新版本），
  或批量 `PATCH .../secrets-bulk` body `{secrets:{NAME:{name,type,text},...}}`（null 表示删）。
- 以后只改代码重传：metadata 加 `"keep_bindings":["secret_text"]` 免重发 secrets，
  `"keep_assets":true` 免重传 assets（注意它会忽略同请求的 assets.config）。
- `PLAYLIST_KEY` 生成后要同步更新 Mac 上 QQ 音乐同步工具的域名与密钥（指向新站 /sync-qq），
  否则歌单停止更新；旧站并行期间注意两边歌单会分叉，切换后只同步新站。

## 6. 启用 workers.dev 路由

```
POST /accounts/{account_id}/workers/scripts/youngyang/subdomain
body: {enabled: true}            // 可选 previews_enabled，默认关着更安全
→ result.enabled / result.previews_enabled
GET 同路径复查；GET /accounts/{account_id}/workers/subdomain 复查子域名应为 youngyang-csy
```

## 7. 部署后复查

API 侧：
- `GET /accounts/{account_id}/workers/scripts` → youngyang 存在
- `GET /accounts/{account_id}/workers/scripts/youngyang/settings` → bindings 含 MEDIA/DB/ASSETS 与 3 个 secret 名
- `GET /accounts/{account_id}/workers/scripts/youngyang/versions` → items[0] 为最新版本
- `GET .../subdomain`、`GET .../secrets`（只有名字）复查

线上核查（https://youngyang.youngyang-csy.workers.dev）：
- [ ] 首页、/gallery/、/life/music/、/work/ 等 14 页面打开正常，底栏手势在手机上实测
- [ ] /content.json 返回 98 条；作品 17 个、专题 77 张缩略图全出图
- [ ] /playlist.json 1094 首，音乐页可播/可切换专辑
- [ ] /admin/ 未登录跳 /admin/login；站主密码登录后后台与摄影管理可用；退出后失效
- [ ] /sync-qq 用新密钥推一次（推与现歌单相同内容应直接返回曲目数、不写库），Mac 同步工具改指向后观察一轮
- [ ] 留言墙、点赞、/owner 登录态正常
- [ ] 用户在国内网络实测打开速度（workers.dev 可能慢/不稳）→ 再决定绑自定义域名
- [ ] 旧站 chatgpt.site 并行保留；正式切换后只在新站编辑，避免数据分叉

## 未确认事项（部署时以实际响应为准）

1. 连接器能否给 assets/upload 设置 Authorization 头（文首，最大风险）。
2. assets 上传 FormData part 构造（Blob+type）为按 spec 推导，未实测。
3. D1 REST /query 请求体大小上限（spec 未标注）；batch+params 避开多语句参数对应问题。
4. deployments 列表响应确切嵌套形状。
> 后台密码：站主在 `/admin` 改过密码后以 D1 `kv_store` 的 `admin-auth` 记录为准；deploy.py 每次部署重设的 secret `ADMIN_PASSWORD` 只是首次登录/兜底，不会覆盖已改的密码。
