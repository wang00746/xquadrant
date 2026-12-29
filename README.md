# 未知象限（xquadrant）

一个把太空科普和前沿 AI 放在一起的小站。

- 在线访问：[https://xquadrant.wang00746.workers.dev](https://xquadrant.wang00746.workers.dev)

## 怎么来的

平时就喜欢刷太空、航天新闻，自己也在用各种 AI 工具，于是干脆把这两块放到一个网站里：一边看深空影像、玩几个太空物理小实验，一边直观对比几个主流大模型。

名字 **xquadrant** 挺简单：`x` 是数学里的未知数，`quadrant` 是象限，合起来就是「未知象限」。

最早这只是一个静态网页作品，后来慢慢补了交互实验、时间轴、收藏夹和社区，最后用 Next.js + Supabase 重写了一遍，挂到了 Cloudflare Workers 上当正式站点长期维护。

## 站里有什么

- **探索大厅（`/`）**：旅行者 1 号估算距地、深空轮播图、NASA 公开影像库、主流 AI 卡片。
- **科学展厅（`/lab`）**：天宫实拍、科技影像、星球重力换算、光速通信延迟模拟、发射速度轨道实验、AI 演示视频。
- **深空编年史（`/chronicle`）**：ISS 实时轨道位置 + 1950 至今航天与 AI 时间轴。
- **AI 选型台（`/models`）**：六维能力雷达、并排对比对话（可选填自己的 API Key）、按场景选模型。
- **观测社区（`/community`）**：点赞排行和留言板，收藏夹支持拖拽排序和账号同步。

## 技术栈

Next.js 16 · React 19 · Tailwind CSS v4 · Supabase · Cloudflare Workers（`@opennextjs/cloudflare`）

## 本地运行与部署

```bash
git clone https://github.com/wang00746/xquadrant.git
cd xquadrant
npm install
cp .env.example .env.local
npm run dev
```

- **建表**：在 Supabase SQL Editor 运行 `supabase/schema.sql`。
- **部署到 Cloudflare Workers**：构建命令 `npm run cf:build`，部署命令 `npm run cf:deploy-only`，并在 Worker 的 Secrets 中配置 `SUPABASE_SERVICE_ROLE_KEY`、`ADMIN_PASSWORD`（可选 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`）。

## 影像与数据来源

站内太空影像及公开数据参考自 NASA、JWST、CMSE（中国载人航天）、ESA、CSA、STScI，仅用于学习与非商业科普展示。
