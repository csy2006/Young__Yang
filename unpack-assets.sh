#!/bin/sh
# 还原二进制图片文件（专题图、封面等）到原路径
set -e
cd "$(dirname "$0")"
cat assets-pack/assets.tar.gz.b64.part* | base64 -d | tar -xzf -
echo "图片已还原"
