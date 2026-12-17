# ourdays 设计系统重构方案

> 版本：v3.0 · 2026-12-17（P0–P4 已落地）
> 范围：ourdays.love 全站（公开页 / 私密页 / 后台 / 登录）
> 原则：先打地基、视觉零变化；地基稳了再谈换主题。她的生日（12 月 19 日）前只做零风险部分。

---

## 1. 现状审计

### 1.1 已有基础（保留）

| 项 | 现状 | 评价 |
|---|---|---|
| 框架 | Next.js 16 + React 19 + Tailwind CSS 4 | 现代，Tailwind 4 的 `@theme` 正是令牌化的最佳载体 |
| 组件库 | shadcn/ui（Base UI） | 只有 6 个组件：avatar / badge / button / card / dropdown-menu / sheet |
| 颜色变量 | `globals.css` 有 shadcn 标准语义变量（background / primary / muted…），含 `.dark` 一套 | 有骨架，但品牌色没有进变量体系 |
| 布局工具类 | `.memory-shell` / `.memory-section` / `.memory-kicker` | 好习惯，应升级为正式令牌 |
| 动效 | CSS keyframes（float / ken-burns / heartbeat / shimmer / aurora）+ framer-motion + canvas/Three.js | 效果丰富，但时长与缓动无统一规范 |

### 1.2 问题清单（实测数据）

1. **品牌色硬编码**：玫瑰 `#d96c82` 在代码中出现 **46 次**、暖金 `#c5a880` 12 次，散落在 10 个文件；另有 `#e8a5b2`、`#e58aa0`、`#ffd9a0` 等近似色各写一份。换色调 = 全站搜替换，且必然漏。
2. **阴影手写**：31 处任意值阴影 `shadow-[...]`，每处手写 rgba；玫瑰光晕阴影至少有 5 种不同参数。
3. **圆角无规范**：`rounded-md` 53 次、`rounded-full` 39 次、`rounded-lg` 22 次、`rounded-2xl` 8 次、`rounded-sm/xl/3xl` 零星——同一类卡片圆角不一致。
4. **字号任意值**：`text-[10px]` 36 次、`text-[11px]` 13 次、`text-[9px]` 10 次——小字层级靠手写像素，没有刻度。
5. **字体未适配中文**：Geist + PingFang/Noto Sans SC 回退；标题与正文同字体，没有衬线/手写体点缀，情书类内容缺少「信」的质感。
6. **组件缺失**：input / textarea / dialog / tabs / skeleton / toast / pagination 均不存在，页面里手写表单与分页（如 letters-feed 的分页按钮、letter-comments 的输入框）。
7. **深色模式半成品**：`.dark` 变量存在且有 theme-provider，但品牌色（玫瑰）在深色下无定义，星河板块是写死的深色渐变，与主题系统脱节。
8. **动效三套并行**：CSS 动画、framer-motion、canvas 各自定义时长（0.35s / 0.8s / 7s / 14s / 28s…），缓动曲线不统一；reduced-motion 只覆盖了 CSS 部分。

---

## 2. 设计语言定位（已定稿：混合版）

2026-12-17 对比三版首页样稿（A 电影星夜 / B 杂志编辑 / C 手账拼贴）后定稿为混合版：

- **B 杂志编辑做骨架**：米白纸面、超大标题、编号章节、竖排小字、不对称网格、照片出血、细线分隔。内容以阅读为主（情书/故事/时间线），编辑排版最耐看。
- **A 电影星夜做高潮**：首页星河板块与纪念日/生日模式整段坠入深靛蓝星空，宋体细字宽字距，水晶爱心星系只在深色里成立。
- **C 手账元素做点缀**：拍立得、纸胶带、手写批注只出现在照片页与情书页，贵在少。

一句话：**平时打开像一本两个人的杂志，滚到星河坠入夜空，生日那天整站切换星夜。**

三条设计原则：

1. **克制**：颜色只用三组（暖金 / 玫瑰 / 夜空），效果再炫也收在令牌内。
2. **有呼吸感**：大留白、慢动效（≥0.6s 的过渡、7s+ 的漂浮），不做急促的 UI 反馈动画。
3. **她看得懂**：所有交互有文字提示（如「拖动旋转我们的星系」），不玩隐藏手势。

---

## 3. 令牌体系（Design Tokens）

采用三层结构，全部落在 Tailwind 4 的 `@theme` + CSS 变量中：

```
原始令牌 (primitive)   --rose-500: #d96c82
语义令牌 (semantic)    --color-accent: var(--rose-500)
组件令牌 (component)   --card-shadow: ...（仅少数复杂组件）
```

### 3.1 颜色

**品牌色阶**（由现有硬编码色归纳、补齐阶梯）：

| 色阶 | 值 | 来源/用途 |
|---|---|---|
| gold-300 | `#e6d7bd` | 暖金浅（深色模式 primary 现值 `#d6c3a9` 附近） |
| gold-400 | `#d6c3a9` | 深色 primary |
| gold-500 | `#c5a880` | **品牌暖金**（现 primary） |
| gold-600 | `#a98c64` | 暖金深（hover/文字） |
| rose-200 | `#f6d3da` | 玫瑰雾（背景晕染） |
| rose-300 | `#e8a5b2` | 柔粉（现有硬编码） |
| rose-400 | `#e58aa0` | 玫瑰浅（现有硬编码） |
| rose-500 | `#d96c82` | **品牌玫瑰**（46 处硬编码的真身） |
| rose-600 | `#c2546e` | 玫瑰深（hover/强调文字） |
| night-700 | `#3a2a55` | 星河紫 |
| night-800 | `#1b1e45` | 星河靛 |
| night-900 | `#0b1026` | 星河夜空（星河板块渐变三色收编） |
| paper | `#fbfbf9` | 现 background |
| ink | `#1c1917` | 现 foreground |

**语义映射**：保留 shadcn 语义名（background/foreground/primary/accent/muted/border/ring…），新增 `--color-rose`、`--color-gold`、`--color-night` 及对应 foreground；`.dark` 下玫瑰提亮一阶（rose-400），夜空色成为 background 基底。星河板块渐变改引用 night 色阶，不再写死。

### 3.2 字体

| 角色 | 字体 | 用途 |
|---|---|---|
| 正文 sans | Geist + PingFang SC / Noto Sans SC | UI 与正文（现状保留） |
| 标题 serif | Noto Serif SC（子集化加载） | 页面大标题、情诗、情书标题——「信」的质感 |
| 数字 mono | Geist Mono | 倒计时、天数（tabular-nums） |

字号刻度收编任意值：`text-[9px]/[10px]/[11px]` → 定义 `--text-micro: 0.625rem`（10px）、`--text-caption: 0.6875rem`（11px），9px 全部升为 micro。标题层级用 Tailwind 标准刻度 + `font-light` 为主（现状风格保留）。

### 3.3 圆角 / 阴影 / 间距

- **圆角**：`--radius: 0.375rem` 为基准保留；规范用法——卡片 `rounded-xl`（统一，替代现在的 md/lg/2xl 混用）、按钮/徽章 `rounded-full`、输入框 `rounded-md`、拍立得 `rounded-sm`。分阶段迁移，不一次性全改。
- **阴影**：定义 4 个语义阴影替代 31 处手写：
  - `--shadow-card`：常规卡片
  - `--shadow-lift`：hover 上浮
  - `--shadow-rose`：玫瑰光晕（`0 20px 40px -20px rgba(217,108,130,.4)` 为标准值）
  - `--shadow-night`：深色板块大投影
- **间距**：沿用 Tailwind 4px 刻度；页面级节奏固定为 section `py-24`、shell `max-w-6xl px-6/8/12`（现 memory-* 工具类转正为令牌类）。

### 3.4 动效令牌

| 令牌 | 值 | 用途 |
|---|---|---|
| `--duration-fast` | 200ms | hover、按钮反馈 |
| `--duration-base` | 450ms | 卡片、弹窗 |
| `--duration-slow` | 800ms | 入场、诗句切换 |
| `--ease-out-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | 全站统一缓出 |
| `--ease-drift` | `ease-in-out` | 漂浮/呼吸类循环动画 |

CSS keyframes、framer-motion transition、canvas 参数逐步对齐这组令牌；reduced-motion 覆盖范围扩展到 framer-motion（`useReducedMotion` 已部分使用，补齐 Reveal 等组件）。

---

## 4. 组件层规划

### 4.1 补齐基础组件（shadcn 官方实现，改令牌）

input、textarea、label、dialog、tabs、skeleton、sonner(toast)、pagination、separator、tooltip。

### 4.2 品牌组件（收敛现有手写样式）

| 组件 | 收敛来源 | 说明 |
|---|---|---|
| `GlassPanel` | 星河三卡、登录毛玻璃卡 | 深色/浅色两种玻璃拟态 |
| `GlowCard` | letter-card、anniversary 卡、timeline 卡 | 顶部渐变线 + hover 光晕 + 扫光，统一实现 |
| `Polaroid` | story 页、星河照片卡 | 拍立得相框 + 题注 |
| `PageHero` | 已有 | 保留，颜色改令牌 |
| `Kicker` | memory-kicker 各处手写 | 英文小字标签 |
| `CountBadge` | 「已收藏 X 封」等徽章 | 玫瑰描边徽章 |
| `Pagination` | letters-feed 手写分页 | 换 shadcn pagination + 品牌样式 |

### 4.3 效果层（保持独立，不进设计系统）

Three.js 爱心星系、雪花/花瓣 canvas、星空、八音盒属于「体验层」，只要求引用颜色令牌（如粒子色读 CSS 变量），不做组件化约束。

---

## 5. 主题规划（地基之后）

1. **星夜模式**：完善 `.dark`——夜空色打底、玫瑰提亮、卡片变深靛玻璃；跟随系统或手动切换（theme-provider 已就绪）。
2. **季节主题**：`data-season` 属性切换 accent 微调（春玫瑰、夏金、秋琥珀、冬冰蓝），与现有四季粒子呼应；只动令牌值，零组件改动。
3. **纪念日模式**：生日/纪念日当天自动开启特殊令牌集（金粉配色 + 爱心粒子），如 12 月 19 日生日模式——依赖令牌化后才好做。

---

## 6. 迁移计划

| 阶段 | 内容 | 风险 | 建议时机 |
|---|---|---|---|
| **P0 令牌层** | `@theme` 定义色阶/阴影/字号/动效令牌；46+12 处硬编码色替换为令牌；31 处阴影收敛为 4 个语义阴影 | 低（视觉零变化，逐文件替换+截图对比） | 生日前可做 |
| **P1 组件层** | 补齐 10 个基础组件；抽 GlassPanel/GlowCard/Polaroid/Kicker；分页与表单换组件 | 中（触及交互，需逐页验证） | 生日后 |
| **P2 字体与圆角** | Noto Serif SC 标题字体；卡片圆角统一 rounded-xl；小字刻度收编 | 中（视觉微变，需你确认观感） | 生日后 |
| **P3 主题** | 星夜模式完善；季节主题；纪念日模式机制 | 低-中 | 随 P1/P2 后 |
| **P4 文档与守卫** | 仓库内 `docs/design-system.md` 定稿；ESLint 规则禁止硬编码十六进制颜色（effects 目录豁免）；组件预览页 `/design`（仅登录可见） | 低 | 与 P1 同步 |

每阶段独立 PR、独立合并部署，任何一阶段都可单独回滚。

---

## 7. 验收标准

- 全站 `grep '#d96c82'` 在组件代码中为 0（仅令牌定义处保留）
- 任意值阴影 `shadow-[` 降至个位数（仅效果层）
- 换品牌色只需改 `globals.css` 一处，全站跟随
- 深色模式下所有页面可读、无白块
- typecheck / lint / build 全绿；每页截图与重构前对比无意外变化（P0）

---

## 8. 待你拍板的问题

1. 标题字体要不要上 Noto Serif SC（宋体感）？还是保持全无衬线的现代感？
2. 星夜模式（深色）是跟随系统、手动切换，还是干脆全站常驻星夜风？
3. 季节主题自动切换 accent，要不要？
4. 组件预览页 `/design` 做不做（方便你以后看全站零件）？

---

## 9. 落地状态（2026-12-17）

- **P0 令牌层** ✅ PR #5：品牌令牌进 `@theme`，硬编码品牌色清零（effects 粒子色豁免）。
- **P1 组件层** ✅：input/textarea/label/dialog/tabs/skeleton/separator/tooltip/pagination（Base UI）；品牌组件 `src/components/brand`（Kicker/ChapterHeading/GlassPanel/GlowCard/Polaroid/CountBadge）；letters 分页与评论输入框已换组件。
- **P2 杂志排版** ✅：Noto Serif SC 标题字体（系统宋体回退）；首页刊头式 hero（刊头线、超大宋体标题、竖排诗句）；公开页编号章节 01–05；卡片圆角 rounded-xl；小字收编 text-micro/text-caption（后台除外）；照片/情书页手账批注点缀。
- **P3 生日模式** ✅：12 月 19 日（Asia/Shanghai）自动开启，`?birthday=preview` 可预览；hero 问候、雪花混玫瑰金爱心、八音盒生日旋律、送心爆发增强、点击打开的生日信（文案在 `src/lib/birthday-letter.ts`，可直接改）。开启前不渲染任何生日内容。
- **P4 守卫** ✅：ESLint `no-restricted-syntax` 禁止组件代码硬编码品牌色十六进制（effects 豁免）。
- 未做：星夜深色主题完善、季节主题、`/design` 组件预览页（后续可选）。
