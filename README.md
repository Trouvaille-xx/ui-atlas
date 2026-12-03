# UI Atlas · 交互组件图鉴

把 UI/UX 的交互效果拆成一条条可复用的条目：**现场就能玩，参数可以调，源码和提示词可以拿走**。

自用优先，之后免费开放。前台 + 后端 + 后台管理，不是静态页面拼贴。

> 视觉与信息结构参考 [bencho.dev](https://bencho.dev)，但条目、代码、提示词与分类体系都是自己维护的。
> 这不是抄作业，是把平时看到的好手感整理成一个能反复翻的库。

---

## 快速开始

需要 **Node.js 22.5+**（项目使用 Node 内置 `node:sqlite`）与 pnpm。

```bash
pnpm install
pnpm dev          # http://localhost:3200
```

- 数据库：Node 内置 `node:sqlite`，首次启动自动建表并补齐种子条目（`.data/atlas.db`）。
- 后台：`http://localhost:3200/admin`，默认口令 `atlas-admin`（用 `ADMIN_PASSWORD` 环境变量覆盖）。
- 种子条目只在 slug 不存在时插入，后台改过的内容不会被覆盖。

```bash
pnpm typecheck    # tsc --noEmit
pnpm check:ui     # 设计规范自检（emoji / 禁用色 / 写死尺寸 / 说明性备注）
pnpm smoke        # 对运行中的站点做路由冒烟
pnpm build        # 生产构建
node scripts/reseed.mjs <slug>   # 开发期：删掉某条种子条目，下次请求重新播种
```

## 一条条目是什么

| 字段 | 说明 |
| --- | --- |
| 标题 / 一句话说明 | 它是什么、解决什么问题（详情页只展示这一句，不再有正文段落） |
| 结构组件 `structural` | 一个分类：按钮、菜单、弹窗、表单、选择器、列表、导航、卡片、数据图表、反馈提示、图标组、媒体、梗图、布局 |
| 交互方式 `interactions` | 多个分类：点按、拖拽、悬浮、长按、输入、滑动、滚动、选择、加载 |
| 演示 `demoKind` | `react` = 仓库里的真实组件；`html` = 后台粘贴的单文件 HTML/CSS/JS（沙箱 iframe 运行） |
| 参数 `props` / 控制器 `controls` | 详情页可实时调参 |
| 提示词 `prompt` | 可直接交给 AI 复现这个效果；只描述最终样子与手感，不约定实现方式 |
| 源码 `sourceCode` | React 条目默认读磁盘真实文件；html 条目存在库里 |
| 状态 `status` | `published` / `draft` |

两种归类是并行的：同一条目只属于一个结构分类，但可以带多个交互方式。

## 目前收录的 Demo

判断标准：**结构或交互方式不同**才算新条目，换色、换尺寸不算。

| 条目 | 结构 | 交互 | 一句话 |
| --- | --- | --- | --- |
| Magnetic select | 选择器 | 选择 / 点按 / 悬浮 | 六边形圆片簇，选中项原地涨大、其余让位 |
| Hold to delete | 按钮 | 长按 / 点按 | 按住走满进度才执行删除 |
| Elastic slider | 选择器 | 拖拽 / 选择 | 橡皮筋式滑杆，松手吸附刻度 |
| Jelly tabs | 导航 | 点按 / 选择 | 指示块先挤压再带惯性弹到目标 |
| Hover dock | 图标组 | 悬浮 / 点按 | 图标按光标距离放大、邻居跟涨 |
| Morph loader | 反馈提示 | 加载 | 圆 / 方 / 三角 / 星形连续变形 |
| Swipe deck | 卡片 | 滑动 / 点按 | 一叠卡片横滑飞出、下一张补位 |
| Radial hold | 菜单 | 长按 / 点按 | 长按弹出扇形菜单，滑动选择 |
| Drag reorder | 列表 | 拖拽 | 拖动排序，插入位有指示线 |
| Sheet drawer | 弹窗 | 拖拽 / 点按 | 底部抽屉多档吸附 |
| Scroll reveal | 布局 | 滚动 | 内部滚动容器里段落逐块浮现 |
| Inline edit | 表单 | 输入 / 点按 | 点单元格就地变输入框，回车提交 |
| Command palette | 菜单 | 输入 / 点按 | 输入即过滤命令，上下键选择执行 |
| Wheel picker | 选择器 | 拖拽 / 选择 | 竖向滚轮带惯性吸附，选中项居中 |
| Meter bars | 数据图表 | 加载 / 悬浮 | 条形从 0 生长，悬浮显示占比 |
| Image compare | 媒体 | 拖拽 | 前后对比拖拽揭示，双击回中 |
| Meme caption | 梗图 | 输入 | 台词实时压在画面上，字号自适应 |

覆盖 **9 / 9** 种交互方式；结构分类覆盖 **14 / 14**（按钮、菜单、弹窗、表单、选择器、列表、导航、卡片、数据图表、反馈提示、图标组、媒体、梗图、布局）。

## 技术栈

- **Next.js 15** App Router + **React 19** + TypeScript（strict）
- **Node 内置 `node:sqlite`** 持久化，零原生依赖、零外部服务
- 手写设计系统（`src/app/globals.css` / `motion.css` / `editorial.css`）：白底 + 银灰面板 + 近黑主色 + 唯一强调色（钴蓝 `#1b4dff`），不引 UI 框架
- 后台鉴权：HMAC 签名 cookie（`src/lib/auth.ts`），单管理员口令
- 条目详情是应用式查看器：左侧演示舞台 + 右侧参数面板，舞台顶部三档切换「预览 / 提示词 / 代码」，参数实时可调

## 目录

```
src/
  app/
    page.tsx                 首页：Hero + 探索 Tab
    browse/                  全部条目 + 搜索与双轴筛选
    interactions/[slug]/     按交互方式
    components/[slug]/       按结构组件
    blocks/[slug]/           条目详情：演示 + 控件 + 参数
    about/                   重定向到关于弹窗
    login/ admin/            后台登录与管理
    api/blocks/              公开只读 JSON
    api/admin/ api/auth/     后台读写与登录
  blocks/                    Demo 组件 + manifest + registry
  components/                公开站组件（含 admin/）
  lib/                       db / repo / seed / taxonomy / auth / source / types
docs/COORDINATION.md         协作与设计约定（改代码前先读）
docs/ARCHITECTURE.md         架构与信息层级
scripts/                     自检 / 冒烟 / 截图 / 重播种
```

## 新增一个条目

**React 组件**（推荐，手感可控）：

1. 在 `src/blocks/` 或批次目录（如 `src/blocks/batch-a/`）建 `<key>.tsx` + `<key>.module.css`，签名 `({ params }: DemoProps)`
2. 批次目录的 `manifest.ts` 追加 `{ key, name, file, note }`（file 相对 `src/blocks`）
3. 批次目录的 `index.tsx` 注册组件
4. `src/lib/seed-data/` 对应文件追加条目（slug = key）

**纯 HTML**：在后台新建，`demoKind` 选 `html`，粘贴单文件 HTML 即可直接运行。

新增批次的写法：复制 `batch-a/` 结构（`index.tsx` 导出组件表、`manifest.ts` 导出元信息、`src/lib/seed-data/batch-x.ts` 导出条目），再在 `registry.tsx`、`manifest.ts`、`seed-data/index.ts` 里各加一行合并即可，多人并行开发互不冲突。

## 部署

`pnpm build` 后 `pnpm start`，或用 `output: "standalone"` 的产物：

- 环境变量：`ADMIN_PASSWORD`（必须有）、`ADMIN_SECRET`（可选，签名密钥）、`ATLAS_DATA_DIR`（SQLite 持久化目录，默认 `.data`）
- 单机部署时挂载一个持久化目录给 `ATLAS_DATA_DIR`，数据库文件随服务走。
- `standalone` 产物会把构建时的 `.data/` 一起带上，**发布前先清掉 `.data`**（或构建前移到别处），运行时再用 `ATLAS_DATA_DIR` 指到持久化目录，避免把本地演示数据打包上线。

## 后面会长出来的

组件独立页、图标组与梗图库、条目关联、按提示词反向搜索、给 AI 用的条目接口与 MCP。

## 许可

[MIT](LICENSE)
