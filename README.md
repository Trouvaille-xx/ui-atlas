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
| Magnetic select | 选择器 | 选择 / 点按 / 悬浮 | 七颗圆片按正六边形排布，选中的那颗在原地涨大，其余顺着力道让开；光标靠近时整簇朝光标轻偏。 |
| Hold to delete | 按钮 | 长按 / 点按 | 按住 1.2 秒，进度走满才真正执行删除。 |
| Elastic slider | 选择器 | 拖拽 / 选择 | 拖动时轨道被拉长、拇指带惯性，松手回弹到最近的刻度。 |
| Jelly tabs | 导航 | 点按 / 选择 | 切换标签时，指示块先被挤扁，再带着惯性弹到目标位置。 |
| Hover dock | 图标组 | 悬浮 / 点按 | 光标靠近时图标按距离放大、邻居跟着隆起，触屏点按即选中。 |
| Morph loader | 反馈提示 | 加载 | 圆、方、三角与星形之间连续变形的加载指示，速度与形状数量可调。 |
| Swipe deck | 卡片 | 滑动 / 点按 | 一叠三张卡片，横向拖动跟手倾斜，松手过阈值就飞出，下一张补位。 |
| Radial hold | 菜单 | 长按 / 点按 | 长按弹出扇形菜单，滑到哪一格亮哪一格，松手确认并留下结果。 |
| Drag reorder | 列表 | 拖拽 | 按住一行拖动重排，其余行让位、插入处有指示线，松手弹性落位。 |
| Sheet drawer | 弹窗 | 拖拽 / 点按 | 底部抽屉三档吸附，拖把手调高度，遮罩随档位加深。 |
| Scroll reveal | 布局 | 滚动 | 内部滚动时段落错峰浮现，右侧进度条同步推进，到底出现完成标记。 |
| Wheel picker | 选择器 | 拖拽 / 选择 | 竖向滚轮选择，拖动带惯性，松手吸附并把选中项居中放大。 |
| Meter bars | 数据图表 | 加载 / 悬浮 | 横向条形依次生长，悬浮某条看数值与占比，总计同步累加。 |
| Image compare | 媒体 | 拖拽 | 自绘前后对比，拖竖线分界露出调整前后，双击手柄复位。 |
| Magnetic button | 按钮 | 点按 / 悬浮 | 按钮被光标吸近：靠近时朝光标偏移并放大，按下压扁再弹回。 |
| Card flip | 卡片 | 点按 / 拖拽 | 卡片可点按或拖动翻面，拖过一半自动翻完，落定后还会惯性摇两下。 |
| Stack shuffle | 卡片 | 点按 / 拖拽 | 牌堆按左上到右下斜着叠放，点按或拖动顶牌甩到底部，像洗牌。 |
| Hold record | 媒体 | 长按 | 按住录音：波形与计时同步走，松手显示时长，短按提示太短。 |
| Scratch reveal | 媒体 | 拖拽 | 拖动刮开银灰覆盖层，露出兑奖文字，刮过阈值自动全部揭开。 |
| Drag select | 布局 | 拖拽 | 在空白处拖出选框圈住方块，松开保持选择，点空白或 Esc 清空。 |
| Split resize | 布局 | 拖拽 | 拖动分隔条调整两栏宽度，带最小宽度与回弹，双击复位五五开。 |
| Swipe actions | 列表 | 滑动 | 列表行左滑吸出编辑与删除操作，同一时间只允许一行展开。 |
| Type scramble | 反馈提示 | 输入 | 文字先乱码闪烁、再逐字归位，输入即重播，速度与闪烁可调。 |
| Count odometer | 数据图表 | 加载 | 数字逐位滚到目标值，低位先滚，按钮换下一个目标。 |
| Accordion peek | 列表 | 悬浮 | 悬停展开预览、其余行压缩，点击可固定展开。 |
| Drag trash | 列表 | 拖拽 | 拖行到垃圾桶删除，靠近时桶盖张开，拖回则回弹复位。 |
| Split flap | 反馈提示 | 加载 | 机场翻牌屏：字符上下两片逐格翻出新词，可循环。 |
| Paper tear | 卡片 | 拖拽 | 按住卡片一侧撕开，锯齿裂口带着毛边分开，双击复位。 |
| Ink drop | 反馈提示 | 点按 | 点击落墨，墨迹以不规则边缘扩散、收缩淡去，可连续叠加。 |
| Domino chain | 反馈提示 | 点按 | 点第一片，整排骨牌依次向右倒下，最后一片落定时整排回弹。 |
| Spring chain | 布局 | 拖拽 | 拖动末端圆点，整条链子像弹簧一样跟随、甩动，松手回弹。 |
| Elastic grid | 布局 | 悬浮 | 光标撑开方格点阵，格子让位、间距变大，点按会弹一下。 |
| Fold panel | 布局 | 拖拽 | 拖动把面板沿中线对折，折过一半自动折完，背面露出另一层内容。 |
| Sticker peel | 媒体 | 悬浮 | 光标掀贴纸角，点击撕下，露出底下的面板，可再贴回去。 |
| Rubber stamp | 反馈提示 | 点按 | 按住盖章，纸面震动，留下歪斜印记，可连续叠印。 |
| Wave text | 反馈提示 | 悬浮 | 光标扫过标题，字符起伏成一道推进的波，移开后余波平息。 |
| Accordion stack | 卡片 | 点按 | 五张卡片像折扇一样展开，点某张抽到最上面。 |
| Gravity cards | 卡片 | 加载 / 点按 | 撒牌后五张卡片受重力落下，落地压扁再弹起，堆在底部。 |
| Water ripple | 媒体 | 点按 | 点击深色水面扩散出同心涟漪，可叠加，按住中心微微起伏。 |
| Sand pour | 媒体 | 加载 | 细沙从上方漏斗落下，在底部堆成锥形沙丘，点一下翻转重来。 |
| Dice roll | 反馈提示 | 点按 | 骰子在空中翻滚、落地弹跳后停住，显示新的点数。 |
| Magnetic filings | 反馈提示 | 拖拽 | 拖动磁铁，铁屑排成放射状聚拢，移开散回原位。 |
| Slinky | 布局 | 拖拽 | 拖动弹簧拉长、松手回弹震荡，也能往侧面甩。 |
| Marble settle | 布局 | 加载 | 点一下弹珠落下互撞，最后安静停在碗底。 |
| Magnetic particles | 反馈提示 | 悬浮 | 光标把粒子吸成一团并绕行，移开后带惯性散回。 |
| Paper fold | 卡片 | 拖拽 | 按住信纸往左下拖，沿折痕依次折起，露出背面。 |
| Zipper | 表单 | 拖拽 | 拖动拉链头，两排齿一格格咬合或分开，到头有停住反馈。 |
| Bubble wrap | 反馈提示 | 点按 | 点或拖过气泡膜，逐个按破，计数到 60% 可一键重铺。 |
| Pin art | 媒体 | 点按 / 拖拽 | 按住拖动，针板被顶出浮雕，松手后针缓缓回落。 |
| Gear train | 媒体 | 拖拽 | 三个大小不同的齿轮咬合，转一个其余按齿比反着转。 |
| Pulley | 布局 | 拖拽 | 下拉绳端提起重物，绳长守恒，松手重物落下回弹。 |
| Balance scale | 数据图表 | 拖拽 | 把砝码拖到左右托盘，横梁按重量差倾斜，平衡时高亮。 |
| Cloth drape | 媒体 | 拖拽 | 拖动布上的点拉起褶皱，松手布料自然垂坠回摆。 |
| Balloon inflate | 反馈提示 | 长按 | 按住气嘴充气，气球变大变淡，超出容量后炸开。 |
| Cork pop | 卡片 | 拖拽 | 向上拔瓶塞，阻力渐大，临界点啵地弹出并冒雾。 |
| Door hinge | 布局 | 拖拽 | 拖动门板开合，门后有房间，松手小幅回摆，双击关门。 |
| Blind pull | 布局 | 拖拽 | 拉绳带动百叶依次翻转，光一点点透进来，松手绳头回弹。 |
| Typewriter | 反馈提示 | 输入 | 字锤敲下字符才落纸，满行自动换行并闪铃。 |
| Vinyl scratch | 媒体 | 拖拽 | 搓动唱盘带惯性旋转，快转时泛起波纹，松手缓慢停转。 |
| Xylophone | 反馈提示 | 点按 | 点按琴键下沉、邻居共振，连续点按有连击感。 |
| Brush stroke | 媒体 | 拖拽 | 拖动画笔，快慢决定笔画粗细与墨色浓淡。 |
| Labyrinth tilt | 布局 | 拖拽 | 拖动倾斜木板，小球顺斜度在迷宫通道里滚动撞墙。 |
| Trampoline | 反馈提示 | 拖拽 | 下拉弹性网面松手弹球，抛球后弹跳逐次衰减。 |
| Liquid merge | 媒体 | 拖拽 | 拖动液滴靠近拉出细颈并融合，拉开时细颈断开。 |
| Rope bridge | 布局 | 拖拽 | 按住绳身拉出起伏，松手后余波摆动回到垂弧。 |
| Spinning top | 反馈提示 | 拖拽 | 甩动陀螺高速旋转，减速时进动摇晃最后倒下。 |

覆盖 **9 / 9** 种交互方式；结构分类 **13 / 14**。判断标准：机制本身不常见、有物理手感、能反复玩才收；普通控件与一次性彩蛋不收。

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
