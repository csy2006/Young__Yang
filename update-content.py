#!/usr/bin/env python3
"""更新 Young__Yang 线上 content：个人资料 about 字段 + 更新日志条目。"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from backup import call, ACCOUNT, D1_ID

res = call("POST", f"/accounts/{ACCOUNT}/d1/database/{D1_ID}/query",
           {"sql": "SELECT value FROM kv_store WHERE key='content'"})
items = json.loads(res["result"][0]["results"][0]["value"])
me = next(i for i in items if i["type"] == "个人资料")
me.update({
    "status": "期末季 · 在实验室和图书馆之间",
    "about0": "iPhone 14 Pro · iMac · Sony A6000。照片大多是 A6000 拍的，手机负责随手记。",
    "about1": "React / Vite 写站，C 和 Python 写算法，QQ 音乐听歌，GitHub 存一切。",
    "about2": "2025 入学广东技术师范大学数据科学 → 加入智联 AIoT 实验室与学院科委/竞赛部 → 2026 做 PixelCraft、PrismDen 与这个站 → 现在大二，方向计算机视觉与边缘设备。",
    "about3": "计算机视觉、图像处理、算法与数学建模；这学期在啃计算机组成、运筹学和数据库。",
    "about7": "把 Young__Yang 迁到 Cloudflare 并持续打磨；实验室的视觉项目在推进中。",
})
updates = [
    {"id": "log-20270101-a", "type": "更新", "title": "网站迁到 Cloudflare，正式切换", "body": "Young__Yang 从旧平台迁到 Cloudflare，歌单同步、留言与后台全部接通。", "date": "2027-01-01"},
    {"id": "log-20270101-b", "type": "更新", "title": "摄影专题精选 12 张上线", "body": "从 77 张里挑了 12 张做门面，打开专题默认看精选。", "date": "2027-01-01"},
    {"id": "log-20270101-c", "type": "更新", "title": "作品简介与标签补全", "body": "17 个作品都补了技术标签和更完整的介绍。", "date": "2027-01-01"},
]
items = [i for i in items if not i["id"].startswith("log-")] + updates
call("POST", f"/accounts/{ACCOUNT}/d1/database/{D1_ID}/query",
     {"sql": "UPDATE kv_store SET value=?, version=version+1 WHERE key='content'",
      "params": [json.dumps(items, ensure_ascii=False)]})
print("content updated:", len(items), "items")
