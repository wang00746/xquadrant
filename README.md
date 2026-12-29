# 未知象限（xquadrant / Unknown Quadrant）

一座将**深空探索**与**前沿人工智能**汇聚于同一视角的交互式科普与观测站点。

- **在线体验**：[https://xquadrant.wang00746.workers.dev](https://xquadrant.wang00746.workers.dev)

---

## 一、网站由来

「未知象限」最初源于一个很简单的小兴趣：平时喜欢关注太空天文与航天动态，同时也一直在体验和对比各类前沿人工智能工具。看多了浩瀚的星云影像与探测器实况，又每天和各种大模型打交道，便萌生了一个想法——能不能把「仰望深空」的浪漫与「理解 AI」的实用，放进同一个沉浸式网站里？

希望通过直观的高清影像、可动手玩的物理小实验，以及清晰易懂的模型对比工具，让同样对宇宙和 AI 感兴趣的普通读者也能零门槛地探索这片「未知象限」。

### 为什么叫 `xquadrant`

项目代号与域名 **`xquadrant`** 取自数学与天文的双重意象：**`x`** 代表待解的「未知数」，**`quadrant`** 既是坐标系中的「象限」，也是古老天文观测中的「象限仪 / 星区」。合起来便是「未知象限」，寄托着对深空宇宙与前沿智能这两片未知领域的持续好奇与探索。

### 演进历程

- **v1.0 · 静态起步**：最初作为一个纯静态网页作品诞生，整理了中国天宫空间站、韦伯空间望远镜等经典深空影像与国内外主流大模型名片，并做了第一版星球重力换算小实验。
- **v2.0 · 交互与视觉打磨**：围绕深空观测舱的暗色高对比美学持续重构，加入了深空 × AI 双轨编年史、光速通信延迟模拟、六维能力雷达与单右侧快捷书签，打磨成多页联动的互动展厅。
- **v3.0 · 正式动态公网版（当前版本）**：全面重构为现代全栈动态 Web 应用，接入实时天文与轨道数据、云端数据库、账号与可拖拽同步的收藏夹、模型并排对话对比与观测社区，并部署至 Cloudflare 全球边缘网络持续演进。

---

## 二、核心板块与体验

- **探索大厅（`/`）**：深空遥测状态栏（旅行者 1 号估算距地、UTC 实时跳秒）、高清天文焦点轮播、NASA 公开深空影像实时库与主流 AI `3×3` 场景矩阵。
- **科学展厅（`/lab`）**：中国天宫空间站在轨实拍、宇宙与前沿科技影像库、6 大天体星球重力与弹跳实验、深空光速通信延迟模拟器、发射速度轨道实验及前沿 AI 多模态演示。
- **深空编年史（`/chronicle`）**：国际空间站（ISS）实时轨道追踪雷达，以及 1950–2026 年深空航天与人工智能双轨演进时间轴。
- **AI 选型台（`/models`）**：主流大模型六维能力动态雷达对比、并排对话体验（支持可选自定义兼容 API Key）、交互式场景选型向导与能力全景速查表。
- **观测社区（`/community`）**：热门 AI 模型与深空影像实时点赞排行、分频道观测交流留言板。
- **我的收藏夹与账号同步**：支持拖拽与键盘无障碍排序，登录账号后可跨设备云端同步。

---

## 三、技术架构与动效体系

- **应用框架**：`Next.js 16 (App Router)` + `React 19` + `TypeScript` + `Tailwind CSS v4`
- **数据与认证**：`Supabase`（PostgreSQL + Auth）
- **边缘部署**：`Cloudflare Workers`（`@opennextjs/cloudflare`）
- **交互动效**：`motion`、`@number-flow/react`、`@dnd-kit/core` & `@dnd-kit/sortable`、`liquid-glass-react`、`bezier-easing` 等，遵循 `prefers-reduced-motion` 无障碍降级。

---

## 四、本地运行与自部署指南

### 1. 本地启动

```bash
git clone https://github.com/wang00746/xquadrant.git
cd xquadrant
npm install
cp .env.example .env.local
npm run dev
```

### 2. 数据库初始化

在 Supabase 控制台的 **SQL Editor** 中执行 `supabase/schema.sql`，即可创建业务表、权限策略与初始种子数据。

### 3. 部署到 Cloudflare Workers

- **本地构建与预览**：
  ```bash
  npm run cf:build
  npm run cf:preview
  ```
- **GitHub 自动构建（Cloudflare Workers Builds）**：
  - 将仓库连接至 Cloudflare Workers，**Build command** 填写 `npm run cf:build`，**Deploy command** 填写 `npm run cf:deploy-only`；
  - 在 Worker 的 **Settings → Variables and Secrets** 中添加加密密钥：`SUPABASE_SERVICE_ROLE_KEY`、`ADMIN_PASSWORD`（以及可选的 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`）。

---

## 数据与影像来源致谢

本站收录的太空与航天影像及公开数据参考自以下机构，仅用于科普学习与非商业展示：

- 美国宇航局（NASA）
- 韦伯空间望远镜影像库（JWST）
- 中国载人航天工程网（CMSE）
- 欧洲空间局（ESA）
- 加拿大航天局（CSA）
- 太空望远镜科学研究所（STScI）
