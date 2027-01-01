#!/usr/bin/env python3
"""白敬亭微博同步：Mac 本地运行（住宅 IP），推到 Young__Yang 服务器。"""
import json, re, subprocess, pathlib
BASE = pathlib.Path.home() / "Library/Application Support/YoungYangPlaylist"
KEY = (BASE / "key").read_text().strip()
COOKIE = (BASE / "weibo-cookie.txt").read_text().strip() if (BASE/"weibo-cookie.txt").exists() else ""
args = ["curl","-s","-A","Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
        "-H","Referer: https://m.weibo.cn/"]
if COOKIE: args += ["-H", f"Cookie: {COOKIE}"]
args.append("https://m.weibo.cn/api/container/getIndex?containerid=1076032112496475")
d = json.loads(subprocess.check_output(args, timeout=60))
posts, user = [], None
for c in d["data"]["cards"]:
    m = c.get("mblog")
    if not m or "2014" in m.get("created_at",""): continue
    user = m["user"]
    img = (m["pics"][0].get("large",{}).get("url") or m["pics"][0].get("url")) if m.get("pics") else None
    posts.append({"id":m["id"],"text":re.sub(r"<[^>]+>","",m.get("text","")),"time":m.get("created_at",""),
                  "img":img,"likes":m.get("attitudes_count",0),"comments":m.get("comments_count",0),"reposts":m.get("reposts_count",0)})
payload = {"user":{"name":user["screen_name"],"avatar":user["profile_image_url"],"followers":user["followers_count"],"desc":user.get("description","")},"posts":posts}
out = subprocess.check_output(["curl","-s","-X","POST","-H",f"X-Playlist-Key: {KEY}","-H","Content-Type: application/json",
    "--data-binary","@-","https://youngyang.youngyang-csy.workers.dev/sync-weibo"], input=json.dumps(payload).encode(), timeout=60)
print(out.decode())
