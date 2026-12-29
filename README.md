# 未知象限 3.0 · 全栈动态 Web 应用

从纯静态 HTML 站点升级而来的正式全栈动态平台，基于 **Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Supabase**，并已原生适配 **Cloudflare Workers (`@opennextjs/cloudflare`)** 免费全栈部署（免手机号验证），原装集成 **8 大开源 UI 动效库**。

## 一、核心功能

1. **云端账号与收藏夹同步（`/api/favorites`）**：支持 Supabase Auth 登录及访客自动 Cookie 绑定，内置 `@dnd-kit` 拖拽与键盘排序，松手即持久化至数据库。
2. **后端流式 AI 对话代理（`/api/chat`）**：支持在环境变量托管 `AI_API_KEY`（LIVE 模式）、用户可选 BYOK 后端转发（无 CORS 限制）以及无 Key 时的服务端分块流式演示模式。
3. **NASA / ISS 服务端代理与缓存（`/api/nasa`、`/api/iss`）**：服务端缓存 + 超时自动降级，避免浏览器直连断连。
4. **观测社区与热度排行（`/community`）**：实时点赞热度榜 Top 5 + 分频道讨论留言板。
5. **动态内容管理后台（`/admin`）**：默认口令 `quadrant-admin`（可通过 `ADMIN_PASSWORD` 覆盖），支持增删改 AI 模型、科学影像、编年史节点、审核删除评论，以及一键复制建表 SQL（内置纯字符串模块，边缘运行时可用）。

## 二、原装 8 大开源 UI 动效库

- `motion` (`motion/react`)：`ScrollProgress`、`SpringTabs`、`SpotlightCard`、`AnimatePresence`
- `@number-flow/react`：遥测跳秒、重力换算、发射速度、ISS HUD、雷达分数、点赞数滚筒
- `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`：收藏夹拖拽排序抽屉
- `liquid-glass-react`：首屏核心行动胶囊（`ssr: false` 安全封装）
- `bezier-easing`：光速通信脉冲与六维雷达多边形顶点插值
- **React Bits 风格**：`BlurText`、`StarfieldCanvas`
- **Animate UI 风格**：`SpringTabs`、`AnimatedLikeButton`
- **Magic UI 风格**：`BorderBeam`、`AnimatedCopyButton`、`ScrollProgress`

## 三、本地运行

```powershell
cd D:\Users\Antigravity\unknown-quadrant-app
npm.cmd install
npm.cmd run dev
```

Cloudflare Worker 本地打包与预览：

```powershell
npm.cmd run cf:build
npm.cmd run cf:preview
```

## 四、部署到 Cloudflare Workers + Supabase（免手机号验证）

1. **云端数据库**：已建表于 Supabase（6 张业务表均已就绪并灌入种子数据，亦可随时在 Supabase SQL Editor 运行 `supabase/schema.sql` 复现）。
2. **方式 A · 命令行一键部署**：
   ```powershell
   npx.cmd wrangler login
   npx.cmd wrangler secret put SUPABASE_SERVICE_ROLE_KEY
   npx.cmd wrangler secret put ADMIN_PASSWORD
   # 可选：托管大模型密钥
   npx.cmd wrangler secret put AI_API_KEY
   npm.cmd run cf:deploy
   ```
3. **方式 B · GitHub 仓库直连 Cloudflare Workers Builds**：
   - 将本目录推送至 GitHub 新仓库；
   - 打开 Cloudflare 控制台 → **Workers & Pages** → **Create** → 连接 GitHub 仓库；
   - 构建命令填写 `npm run cf:build`，部署命令填写 `npx wrangler deploy`；
   - 在 Settings → Variables and Secrets 添加加密密钥 `SUPABASE_SERVICE_ROLE_KEY`、`ADMIN_PASSWORD`（以及可选的 `AI_API_KEY`、`AI_BASE_URL`、`AI_MODEL`）。
