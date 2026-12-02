# UI Atlas · 协作与设计约定

这份文件是仓库内的唯一事实来源：任何人（包括 AI 助手）改这个项目之前先读它。

---

## 1. 产品定位

一个自用优先的 UI/UX 交互与组件图鉴。一条「条目」(Block) = 一个可玩的效果 + 源码 + 提示词。
两个并行的分类轴：

- **结构组件**（它是什么）：按钮 / 菜单 / 弹窗 / 表单 / 选择器 / 列表 / 导航 / 卡片 / 数据图表 / 反馈提示 / 图标组 / 媒体 / 梗图 / 布局
- **交互方式**（它怎么动）：点按 / 拖拽 / 悬浮 / 长按 / 输入 / 滑动 / 滚动 / 选择 / 加载

分类字典在 `src/lib/taxonomy.ts`，改那一处就改全站。

## 2. 目录与归属

```
src/app/(public)/...        公开站：首页 / 浏览 / 交互 / 结构 / 详情 / 关于
src/app/admin/**            后台页面（列表 / 新建 / 编辑）
src/app/api/blocks/route.ts 公开只读 JSON 接口
src/app/api/admin/**        后台写接口
src/app/api/auth/**         登录 / 登出
src/blocks/**               Demo 组件与注册表（manifest.ts / registry.tsx / <key>.tsx）
src/components/**           公开站共享组件
src/components/admin/**     后台共享组件
src/lib/**                  db / repo / seed / auth / taxonomy / source / types
```

## 3. 数据模型

`src/lib/types.ts` 里的 `Block` 就是一条条目。要点：

| 字段 | 说明 |
| --- | --- |
| `slug` | 唯一，URL 用；种子条目等于组件名 |
| `structural` | 一个结构分类 slug |
| `interactions` | 多个交互方式 slug |
| `demoKind` | `react`（仓库里真实组件）或 `html`（后台粘贴的 html/css/js，跑在沙箱 iframe） |
| `demoKey` | `demoKind=react` 时对应 `src/blocks/manifest.ts` 的 key |
| `htmlDemo` | `demoKind=html` 时的完整单文件 HTML |
| `props` | 对外参数表：`{name,type,defaultValue,description}` |
| `controls` | 详情页可调控制器：`{key,label,type:'range'|'select',defaultValue,...}` |
| `prompt` | 可直接交给 AI 的复现提示词 |
| `status` | `published` / `draft` |

Demo 组件收到的 props 统一是 `{ params: Record<string, string | number> }`，
参数来自条目里的 `controls` 默认值。

## 4. 设计系统

**风格**：白底 + 银灰面板 + 近黑主色 + **唯一**强调色（钴蓝）。编辑式排版、细线分隔、
大留白、克制阴影；不做纸感暖色，不引入第二个装饰色。

**令牌**（`src/app/globals.css` 顶部 `:root`）：

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--bg` | `#ffffff` | 页面底色 |
| `--surface` | `#ffffff` | 卡片表面 |
| `--surface-2` | `#f3f3f4` | 演示舞台 / 银灰面板 |
| `--surface-3` | `#e9e9ea` | 更深一档的银灰 |
| `--ink` | `#17181a` | 正文与主按钮（近黑，不是纯黑） |
| `--ink-soft` | `#5c5b56` | 次级文字 |
| `--ink-faint` | `#8b8b86` | 元信息 |
| `--line` / `--line-strong` | `#e7e7e5` / `#d5d5d1` | 细线 / 强调线 |
| `--accent` | `#1b4dff` | 唯一强调色：选中态、链接、主操作点 |
| `--accent-deep` | `#0f37cc` | 强调色按下态 |
| `--accent-soft` | `#ebefff` | 强调色浅底 |
| `--ok` / `--warn` / `--danger` | 语义色 | 仅状态用，不做装饰 |

**可复用类**（直接抄，不要另起一套）：

- 布局：`.shell` `.shell--narrow` `.page` `.page__main` `.section` `.section__head` `.section__title` `.stack` `.cluster`
- 文字：`.display` `.display--sm` `.eyebrow` `.lede` `.prose` `.mono`
- 控件：`.btn` `.btn--primary` `.btn--accent` `.btn--ghost` `.btn--sm` `.btn--danger` `.chip-link` `.tag` `.tag--accent` `.tag--outline` `.filter-btn` `.filter-option` `.filter-clear`
- 浏览页：`.filter-bar` `.filter-select` `.filter-pop` `.browse-results`
- 顶栏搜索：`.site-search`（`src/components/site-search.tsx`），提交到 `/browse?q=`；桌面内联、窄屏收成图标，展开时独占一行
- 表单：`.field` `.field__label` `.field__hint` `.input` `.textarea` `.textarea--code` `.select-input` `.field-row--2` `.field-row--3` `.check-grid` `.check-pill` `.switch-row` `.switch` `.form-error` `.form-success`
- 后台：`.admin-shell` `.admin-head` `.admin-head__title` `.admin-toolbar` `.admin-table` `.status-pill` `.form-grid` `.form-section` `.form-section__head` `.row-editor` `.form-actions` `.login-shell` `.login-card`
- 条目查看器：`.viewer` `.viewer__panel` `.viewer__stage` `.viewer__corner` `.viewer__seg` `.viewer__tools` `.viewer__tool` `.viewer__code` `.viewer__side` `.viewer__title` `.viewer__say` `.viewer__tags` `.viewer__ctls` `.vctl` `.viewer__foot`
- 展示：`.block-card` `.props-table` `.box` `.prompt-text` `.code-text` `.empty` `.visually-hidden`

**硬规则**：

1. 主色是近黑 `--ink`，强调色只有 `--accent` 一个；不要引入第二个装饰色。
2. 页面里不写功能说明性备注（「本功能基于…」「由系统自动生成」这类）。需要解释的放进 `/about` 或字段帮助。
3. 不用 emoji，图标一律内联 SVG，`stroke="currentColor"`，24 栅格、1.5 描边。
4. 一屏内同级区块不超过 3 个；列表 / 详情 / 编辑分属不同页面。
5. 不写死宽高与 px 字号：字号用 `rem` / `clamp()`，容器用 `max-inline-size: min(...)`，
   flex 子项加 `min-width: 0`，grid 用 `minmax(0, 1fr)`。触控热区 ≥ 2.75rem 高。
6. 每个可交互元素都要有 hover / press / focus-visible 反馈；动效只碰 `transform` / `opacity`，
   并尊重 `prefers-reduced-motion`。
7. Demo 组件的样式用**同目录 CSS Modules**（`*.module.css`），颜色一律走上面的 CSS 变量。
8. 页面里的 Demo 要**可以直接上手玩**，不要只做静态预览；卡片上的 Demo 用默认参数即可交互，
   导航入口放在标题与「打开」上，不要用整卡覆盖层挡点击。

### 4.1 提示词怎么写

`prompt` 是交给 AI 生成效果的输入，**只描述最终的样子与手感，不约定实现方式**：

- 写：视觉形态、尺寸关系、动作过程、节奏与缓动的感觉、光标/触控下的反馈、参数变化带来的差异、适用场景。
- 不写：React / CSS / 类名 / 属性 / transform / rAF / SVG path / 状态管理 / 第三方库等技术细节。
- 读起来应该像在描述一个已经看到的效果，而不是给工程师的工单。

## 5. Demo 落地流程（新增一个条目）

1. `src/blocks/<key>.tsx` 写组件：`export default function X({ params }: DemoProps)`，用 CSS Module。
2. `src/blocks/manifest.ts` 注册 `{ key, name, file: "<key>.tsx", note }`。
3. `src/blocks/registry.tsx` 注册组件。
4. `src/lib/seed-data/demos.ts` 追加条目：slug 与 key 一致、`demoKind: "react"`、`demoKey`、
   `props` 与 `controls` 对齐组件参数、写清 `prompt`，`status: "published"`。
5. 重启 dev（种子只补缺失 slug）。或直接在后台新建条目。

只用 HTML 的条目（`demoKind: "html"`）：把完整单文件 HTML 写进 `htmlDemo` 与 `sourceCode`，无需动 src/blocks。

## 6. 运行

```bash
pnpm dev        # http://localhost:3200
pnpm typecheck
pnpm build
```

后台口令取 `ADMIN_PASSWORD`，默认 `atlas-admin`。数据库是 `.data/atlas.db`（Node 内置 sqlite）。
