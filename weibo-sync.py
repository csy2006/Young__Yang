#!/usr/bin/env python3
"""白敬亭微博同步：Mac 本地运行，推到 Young__Yang 服务器。"""
import json, os, re, urllib.request, pathlib
BASE = pathlib.Path.home() / "Library/Application Support/YoungYangPlaylist"
KEY = (BASE / "key.txt").read_text().strip() if (BASE/"key.txt").exists() else os.environ.get("YY_KEY","")
COOKIE = (BASE / "weibo-cookie.txt").read_text().strip() if (BASE/"weibo-cookie.txt").exists() else ""
UID = "2112496475"
def get(url):
    req = urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15","Referer":"https://weibo.com/","Cookie":COOKIE})
    return json.loads(urllib.request.urlopen(req, timeout=30).read())
info = get(f"https://weibo.com/ajax/profile/info?uid={UID}")
user = info["data"]["user"]
data = get(f"https://weibo.com/ajax/statuses/mymblog?uid={UID}&page=1&feature=0")
posts = []
for c in data["data"]["list"][:10]:
    posts.append({"id":c["id"],"text":re.sub(r"<[^>]+>","",c.get("text_raw") or c.get("text","")),
      "time":c.get("created_at",""),"img":(c.get("pic_infos") and list(c["pic_infos"].values())[0].get("large",{}).get("url")) or None,
      "likes":c.get("attitudes_count",0),"comments":c.get("comments_count",0),"reposts":c.get("reposts_count",0)})
payload = {"user":{"name":user["screen_name"],"avatar":user["profile_image_url"],"followers":user["followers_count"],"desc":user.get("description","")},"posts":posts}
req = urllib.request.Request("https://youngyang.youngyang-csy.workers.dev/sync-weibo",
  data=json.dumps(payload).encode(), headers={"Content-Type":"application/json","X-Playlist-Key":KEY}, method="POST")
print(urllib.request.urlopen(req, timeout=30).read().decode())
