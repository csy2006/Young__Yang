> ⚠️ 2027-01-01 更新：用户无卡，改走无卡方案（KV + D1 + 密码登录），不再用 R2。
> 本目录数据不变：prints/v3/ 154 图灌 KV，content/qq-favorites/calendar/social 灌 D1 kv_store。
> 上传步骤见 ../DEPLOY.md，文末 R2 命令已作废。

# Young__Yang 数据恢复包清单

备齐日期：2027-01-01。来源：Mac 备份目录 `YoungYang-全站备份-20270101-123208/`（`线上数据/` 与 `网站/work/show/`）。
目标：R2 桶 `youngyang`，本目录结构与 R2 key 一一对应。R2 开通、建桶后按文末命令上传。

## 内容与校验

| R2 key | 来源 | 字节 | 校验 |
|---|---|---|---|
| `prints/v3/编号.webp` + `编号-t.webp`（154 个） | `网站/work/show/` | 20,191,356（合计） | 与 `site/src/prints.json` 的 77 个编号一一对应，缺 0、多 0；全部为合法 WebP（RIFF/WEBP 头），零字节 0 |
| `content` | `线上数据/content.json` 原样 | 22,976 | 裸数组（无外层包装），98 条：个人资料 1、作品 17、手记 3、专题 77；id 98 个无重复；专题 id 集合与 prints.json 编号完全一致；无 `/media/` 附件引用 |
| `qq-favorites` | `线上数据/public-playlist.json` 原样 | 104,625 | 结构 `{date, songs}`，date=2026-12-31，songs 1094 首；无 history 字段，服务端同步时会自动补 |
| `calendar` | `线上数据/public-activity` 原样 | 424 | 结构 `{first, levels, time}` 齐全 |
| `social` | `线上数据/wall.json` + `likes.json` 重建 | 474 | wall 公开留言 0 条 → messages=[]；likes 20 个 key 原样放入（值均为 0）；views/days/regions/limit/log 均为空，访问统计从零开始 |

说明：
- show 目录里共有 82 对图（001–082），只取了 prints.json 中的 77 个编号；018、067、079、081、082 未带入（与已带编号存在重复图）。
- `public-content.json` 仅作比对（同为 98 条、分类一致），未放入恢复包。
- 所有 JSON 均可 parse。

## 上传命令（R2 开通后）

前置：创建桶 `youngyang`，wrangler 已登录（或设置好 API token）。在本目录下执行：

```bash
# 专题图 154 个（循环批量）
bash upload-prints.sh

# 数据对象 4 个
npx wrangler r2 object put youngyang/content --file content --remote --content-type application/json
npx wrangler r2 object put youngyang/qq-favorites --file qq-favorites --remote --content-type application/json
npx wrangler r2 object put youngyang/calendar --file calendar --remote --content-type application/json
npx wrangler r2 object put youngyang/social --file social --remote --content-type application/json
```

注意：上传顺序无依赖；`content` 必须在站主首次后台编辑前就位，否则后台会以 defaults 覆盖预期。
