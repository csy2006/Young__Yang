#!/usr/bin/env bash
# 把 154 个专题图上传到 R2 桶 youngyang 的 prints/v3/ 前缀下。
# 前置：R2 已开通、桶 youngyang 已创建、wrangler 已登录（或 CLOUDFLARE_API_TOKEN 已设置）。
# 用法：在 restore/ 目录下运行 bash upload-prints.sh
set -euo pipefail
cd "$(dirname "$0")"
count=0
for f in prints/v3/*.webp; do
  name="$(basename "$f")"
  npx wrangler r2 object put "youngyang/prints/v3/$name" --file "$f" --remote --content-type image/webp
  count=$((count+1))
  echo "[$count] prints/v3/$name"
done
echo "done: $count files"
