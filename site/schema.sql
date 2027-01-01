-- Young__Yang D1 schema（无卡方案）
-- kv_store 存 4 个 JSON 文档 + 登录限流计数：
--   content / social / qq-favorites / calendar / login-limit
-- version 每次成功写入 +1，服务端用 WHERE version=? 做条件更新防并发覆盖。
CREATE TABLE IF NOT EXISTS kv_store (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1
);
