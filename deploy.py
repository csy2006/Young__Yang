#!/usr/bin/env python3
"""Deploy Young__Yang to Cloudflare Workers (KV + D1 + Static Assets).
Uses the custom.cloudflare-workers credential surrogate; never sees the real token.
"""
import base64, hashlib, json, mimetypes, os, secrets as pysecrets, sys, urllib.request, uuid

sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request

ROOT = os.path.dirname(os.path.abspath(__file__))
ACCOUNT = "72a855fa50675c4afacb95edcb84358f"
KV_ID = "81b79117d0e544e593b78b249441932f"
D1_ID = "9601b51c-7030-4485-b72c-133baa978eef"
API = "https://api.cloudflare.com/client/v4"
STATE_PATH = os.path.join(ROOT, ".deploy-state.json")
SECRETS_PATH = os.path.join(ROOT, ".deploy-secrets.json")

state = json.load(open(STATE_PATH)) if os.path.exists(STATE_PATH) else {}
def save_state():
    json.dump(state, open(STATE_PATH, "w"), indent=2)

if os.path.exists(SECRETS_PATH):
    secrets = json.load(open(SECRETS_PATH))
else:
    secrets = {
        "SESSION_SECRET": pysecrets.token_urlsafe(32),
        "PLAYLIST_KEY": pysecrets.token_urlsafe(32),
        "ADMIN_PASSWORD": pysecrets.token_urlsafe(18),
    }
    with open(SECRETS_PATH, "w") as f:
        json.dump(secrets, f, indent=2)
    os.chmod(SECRETS_PATH, 0o600)

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

opener = urllib.request.build_opener(NoRedirect())

def call(method, path, body=None, content_type="application/json", raw_headers=None, use_surrogate=True):
    url = API + path
    data = None
    headers = {}
    if body is not None:
        if isinstance(body, (dict, list)):
            data = json.dumps(body).encode()
        elif isinstance(body, str):
            data = body.encode()
        else:
            data = body
        headers["Content-Type"] = content_type
    if raw_headers:
        headers.update(raw_headers)
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    if use_surrogate:
        add_surrogate_to_request(req, "custom.cloudflare-workers", allowed_hosts=["api.cloudflare.com"])
    try:
        with opener.open(req, timeout=120) as resp:
            payload = resp.read()
            status = resp.status
    except urllib.error.HTTPError as e:
        payload = e.read(); status = e.code
    try:
        parsed = json.loads(payload)
    except Exception:
        parsed = {"raw": payload[:500].decode("utf-8", "replace")}
    if status >= 400 or (isinstance(parsed, dict) and parsed.get("success") is False):
        raise RuntimeError(f"{method} {path} -> {status}: {json.dumps(parsed)[:800]}")
    return status, parsed

def multipart(parts):
    """parts: list of (name, filename_or_None, content_type, bytes)"""
    boundary = "----yy" + uuid.uuid4().hex
    out = b""
    for name, filename, ctype, data in parts:
        out += f"--{boundary}\r\n".encode()
        disp = f'Content-Disposition: form-data; name="{name}"'
        if filename:
            disp += f'; filename="{filename}"'
        out += (disp + "\r\n").encode()
        out += f"Content-Type: {ctype}\r\n\r\n".encode()
        out += data + b"\r\n"
    out += f"--{boundary}--\r\n".encode()
    return out, f"multipart/form-data; boundary={boundary}"

def main():
    # 0. Verify token
    _, me = call("GET", "/user/tokens/verify")
    print("token verify:", me.get("result", {}).get("status"))

    # 1. D1 schema + seed
    if not state.get("d1Seeded"):
        batch = [{"sql": "CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1)"}]
        for k in ["content", "qq-favorites", "calendar", "social"]:
            value = open(os.path.join(ROOT, "restore", k), encoding="utf8").read()
            batch.append({
                "sql": "INSERT INTO kv_store(key,value,version) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET value=excluded.value, version=kv_store.version+1",
                "params": [k, value],
            })
        _, res = call("POST", f"/accounts/{ACCOUNT}/d1/database/{D1_ID}/query", {"batch": batch})
        print("D1 seed:", [(x.get("success"), x.get("meta", {}).get("changes")) for x in res["result"]])
        state["d1Seeded"] = True; save_state()

    # 2. KV bulk prints (one request, ~27MB base64)
    if not state.get("kvDone"):
        d = os.path.join(ROOT, "restore", "prints", "v3")
        files = sorted(f for f in os.listdir(d) if f.endswith(".webp"))
        payload = [{"key": "prints/v3/" + f,
                    "value": base64.b64encode(open(os.path.join(d, f), "rb").read()).decode(),
                    "base64": True} for f in files]
        _, res = call("PUT", f"/accounts/{ACCOUNT}/storage/kv/namespaces/{KV_ID}/bulk", payload)
        print("KV bulk:", res["result"])
        if res["result"].get("unsuccessful_keys"):
            raise RuntimeError("KV unsuccessful keys present")
        state["kvDone"] = True; save_state()

    # 3. Assets manifest + upload
    dist = os.path.join(ROOT, "site", "dist")
    manifest, by_hash = {}, {}
    for base, _dirs, names in os.walk(dist):
        for name in names:
            full = os.path.join(base, name)
            rel = os.path.relpath(full, dist)
            data = open(full, "rb").read()
            ext = os.path.splitext(name)[1][1:]
            h = hashlib.sha256((base64.b64encode(data).decode() + ext).encode()).hexdigest()[:32]
            manifest["/" + rel.replace(os.sep, "/")] = {"hash": h, "size": len(data)}
            by_hash[h] = (base64.b64encode(data).decode(), ext)
    print("assets files:", len(manifest))

    _, session = call("POST", f"/accounts/{ACCOUNT}/workers/scripts/youngyang/assets-upload-session", {"manifest": manifest})
    session = session["result"]
    completion = None
    if not session.get("buckets"):
        completion = session["jwt"]
    else:
        mime = {"html": "text/html", "js": "text/javascript", "css": "text/css", "webp": "image/webp",
                "png": "image/png", "svg": "image/svg+xml", "webmanifest": "application/manifest+json",
                "txt": "text/plain", "xmp": "application/octet-stream"}
        for i, bucket in enumerate(session["buckets"]):
            parts = [(h, None, mime.get(by_hash[h][1], "application/octet-stream"), by_hash[h][0].encode()) for h in bucket]
            body, ctype = multipart(parts)
            status, res = call("POST", f"/accounts/{ACCOUNT}/workers/assets/upload?base64=true",
                               body, ctype, raw_headers={"Authorization": "Bearer " + session["jwt"]},
                               use_surrogate=False)
            print("assets bucket", i, "status", status)
            if isinstance(res.get("result"), dict) and res["result"].get("jwt"):
                completion = res["result"]["jwt"]
    if not completion:
        raise RuntimeError("no completion JWT")
    print("assets uploaded")

    # 4. PUT worker
    worker_code = open(os.path.join(ROOT, "site", "build", "index.js"), "rb").read()
    metadata = {
        "main_module": "index.js",
        "compatibility_date": "2026-12-01",
        "assets": {"jwt": completion, "config": {"html_handling": "auto-trailing-slash", "not_found_handling": "none"}},
        "bindings": [
            {"type": "kv_namespace", "name": "MEDIA", "namespace_id": KV_ID},
            {"type": "d1", "name": "DB", "database_id": D1_ID},
            {"type": "assets", "name": "ASSETS"},
            {"type": "secret_text", "name": "ADMIN_PASSWORD", "text": secrets["ADMIN_PASSWORD"]},
            {"type": "secret_text", "name": "SESSION_SECRET", "text": secrets["SESSION_SECRET"]},
            {"type": "secret_text", "name": "PLAYLIST_KEY", "text": secrets["PLAYLIST_KEY"]},
        ],
    }
    body, ctype = multipart([
        ("metadata", None, "application/json", json.dumps(metadata).encode()),
        ("index.js", "index.js", "application/javascript+module", worker_code),
    ])
    _, res = call("PUT", f"/accounts/{ACCOUNT}/workers/scripts/youngyang", body, ctype)
    print("worker:", res["result"].get("id"), res["result"].get("modified_on"))

    # 5. Enable workers.dev
    _, res = call("POST", f"/accounts/{ACCOUNT}/workers/scripts/youngyang/subdomain",
                  {"enabled": True, "previews_enabled": False})
    print("subdomain:", res["result"])
    print("DEPLOY DONE https://youngyang.youngyang-csy.workers.dev")

if __name__ == "__main__":
    main()
