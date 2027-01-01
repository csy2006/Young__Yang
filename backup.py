#!/usr/bin/env python3
"""把 Young__Yang 线上 D1 数据备份回 restore/（content/qq-favorites/calendar/social）。

用 custom.cloudflare-workers 凭据代理调 Cloudflare API（同 deploy.py 的 call 方式），
不接触真实 token。只打印各文件字节数，不打印内容。
注意：运行会用线上数据覆盖 restore/ 对应文件，时机由主 agent/站主决定。
"""
import json, os, sys, urllib.request

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request

ROOT = os.path.dirname(os.path.abspath(__file__))
ACCOUNT = "72a855fa50675c4afacb95edcb84358f"
D1_ID = "9601b51c-7030-4485-b72c-133baa978eef"
API = "https://api.cloudflare.com/client/v4"
KEYS = ["content", "qq-favorites", "calendar", "social"]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")


opener = urllib.request.build_opener(NoRedirect())


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json"} if data else {}
    req = urllib.request.Request(API + path, data=data, method=method, headers=headers)
    add_surrogate_to_request(req, "custom.cloudflare-workers", allowed_hosts=["api.cloudflare.com"])
    try:
        with opener.open(req, timeout=120) as resp:
            payload, status = resp.read(), resp.status
    except urllib.error.HTTPError as e:
        payload, status = e.read(), e.code
    parsed = json.loads(payload)
    if status >= 400 or parsed.get("success") is False:
        raise RuntimeError(f"{method} {path} -> {status}: {json.dumps(parsed)[:500]}")
    return parsed


def main():
    placeholders = ",".join("?" * len(KEYS))
    res = call("POST", f"/accounts/{ACCOUNT}/d1/database/{D1_ID}/query", {
        "sql": f"SELECT key, value FROM kv_store WHERE key IN ({placeholders})",
        "params": KEYS,
    })
    rows = {row["key"]: row["value"] for row in res["result"][0]["results"]}
    missing = [k for k in KEYS if k not in rows]
    if missing:
        raise RuntimeError(f"D1 缺少记录: {missing}，未写入任何文件")
    restore = os.path.join(ROOT, "restore")
    os.makedirs(restore, exist_ok=True)
    for key in KEYS:
        # 先校验是合法 JSON，避免把坏数据写进备份
        json.loads(rows[key])
        path = os.path.join(restore, key)
        with open(path, "w", encoding="utf8") as f:
            f.write(rows[key])
        print(f"restore/{key}: {os.path.getsize(path)} bytes")
    print("BACKUP DONE")


if __name__ == "__main__":
    main()
