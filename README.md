# YoungYang

Young__Yang 个人网站，运行在 Cloudflare Workers 上：静态文件走 Workers Static Assets，图片媒体存 Workers KV，内容/歌单/留言等数据存 D1，后台为密码登录。

线上：https://youngyang.youngyang-csy.workers.dev

## 目录

- `site/` — 网站源码（React + Vite 前端，`server.js` 为 Worker 服务端）
- `restore/` — 数据恢复包（内容、歌单、留言/点赞、日历）
- `assets-pack/` — 二进制图片打包（专题图 154 张、封面等），运行 `./unpack-assets.sh` 还原到原路径
- `deploy.py` — 部署脚本（灌数据、上传静态文件、部署 Worker）
- `DEPLOY.md` — 部署手册

## 本地运行

```sh
./unpack-assets.sh
cd site && npm ci && npm run build
```

密钥（后台密码、会话密钥、歌单同步密钥）通过 Cloudflare secrets 设置，不在本仓库中。
