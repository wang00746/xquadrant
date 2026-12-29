-- 未知象限（xquadrant）· Supabase PostgreSQL 数据库 Schema 与真实初始内容
-- 在 Supabase 控制台 -> SQL Editor 中整段粘贴运行即可完成建表。

create extension if not exists "pgcrypto";

-- 1. AI 模型库（仅存储公开核实的客观规格，互动点赞默认归零）
create table if not exists public.ai_models (
  id text primary key,
  name text not null,
  vendor text not null,
  eco text not null default '闭源 API',
  category text not null default 'general',
  theme_key text not null default 'deepseek',
  icon text not null,
  icon_class text not null default '',
  url text not null,
  flagship_series text not null default '',
  context_window text not null default '',
  modalities text not null default '',
  capabilities jsonb not null default '[]'::jsonb,
  description text not null,
  strength text not null,
  tip text not null,
  tags jsonb not null default '[]'::jsonb,
  sort_order int not null default 100,
  likes_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. 科学展厅影像库
create table if not exists public.science_items (
  id text primary key,
  title text not null,
  tag text not null,
  category text not null check (category in ('space', 'experiment', 'compute')),
  src text not null,
  width int not null default 1280,
  height int not null default 720,
  summary text not null,
  detail_desc text not null,
  credit text not null default '未知象限科普影像库',
  sort_order int not null default 100,
  likes_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. 深空 × AI 编年史节点
create table if not exists public.chronicle_events (
  id text primary key,
  year text not null,
  track text not null check (track in ('space', 'ai')),
  title text not null,
  description text not null,
  sort_order int not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. 用户/访客收藏夹（支持拖拽排序与账号云同步）
create table if not exists public.user_favorites (
  owner_id text not null,
  item_id text not null,
  item_type text not null default '收藏',
  title text not null,
  subtitle text not null default '',
  img text not null default '/assets/2.webp',
  is_icon boolean not null default false,
  href text not null default '/',
  position int not null default 0,
  created_at timestamptz not null default now(),
  primary key (owner_id, item_id)
);

create index if not exists idx_user_favorites_owner_pos
  on public.user_favorites (owner_id, position asc);

-- 5. 社区真实点赞记录
create table if not exists public.community_likes (
  owner_id text not null,
  target_type text not null check (target_type in ('model', 'science', 'nasa')),
  target_id text not null,
  created_at timestamptz not null default now(),
  primary key (owner_id, target_type, target_id)
);

-- 6. 观测社区真实留言板
create table if not exists public.community_comments (
  id text primary key,
  channel text not null default 'space' check (channel in ('space', 'ai', 'feedback')),
  author_id text not null,
  author_name text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_community_comments_created
  on public.community_comments (created_at desc);

-- 启用 RLS
alter table public.ai_models enable row level security;
alter table public.science_items enable row level security;
alter table public.chronicle_events enable row level security;
alter table public.user_favorites enable row level security;
alter table public.community_likes enable row level security;
alter table public.community_comments enable row level security;

drop policy if exists "public_read_ai_models" on public.ai_models;
create policy "public_read_ai_models" on public.ai_models for select using (true);

drop policy if exists "public_read_science_items" on public.science_items;
create policy "public_read_science_items" on public.science_items for select using (true);

drop policy if exists "public_read_chronicle_events" on public.chronicle_events;
create policy "public_read_chronicle_events" on public.chronicle_events for select using (true);

drop policy if exists "public_read_comments" on public.community_comments;
create policy "public_read_comments" on public.community_comments for select using (true);

-- 最小权限授权：公网仅可读公共内容表；服务端 service_role 拥有 6 张业务表的完整读写权限
grant usage on schema public to anon, authenticated, service_role;

revoke all on table
  public.ai_models,
  public.science_items,
  public.chronicle_events,
  public.user_favorites,
  public.community_likes,
  public.community_comments
from anon, authenticated, service_role;

grant select on table
  public.ai_models,
  public.science_items,
  public.chronicle_events,
  public.community_comments
to anon, authenticated;

grant select, insert, update, delete on table
  public.ai_models,
  public.science_items,
  public.chronicle_events,
  public.user_favorites,
  public.community_likes,
  public.community_comments
to service_role;

-- 真实公开内容种子数据（互动点赞一律归零，不预置虚拟用户留言）
insert into public.ai_models (id, name, vendor, eco, category, theme_key, icon, icon_class, url, flagship_series, context_window, modalities, capabilities, description, strength, tip, tags, sort_order, likes_count)
values
  ('gemini', 'Gemini', 'Google DeepMind', '国际 · 闭源 API', 'research', 'gemini', '/assets/home/Gemini图标.svg', '', 'https://deepmind.google/models/gemini/', 'Gemini 3 / 4', '1M+ Tokens', '文本 / 图像 / 音频 / 视频', '["multimodal","longdoc","reasoning"]'::jsonb, 'Google DeepMind 原生全模态模型家族，支持超长上下文与图文音视频联合理解，适合跨模态分析与研究协同。', '原生音视频理解、超长上下文、智能体协同', '适合处理长篇图文音视频资料、科研文献梳理与多步骤工具调用。', '["原生全模态","超长上下文"]'::jsonb, 1, 0),
  ('chatgpt', 'ChatGPT', 'OpenAI', '国际 · 闭源 API', 'general', 'chatgpt', '/assets/home/ChatGPT图标.svg', 'is-invert', 'https://openai.com/', 'GPT-6 系列', '约 1M Tokens', '文本 / 图像 / 音频 / 视频', '["multimodal","reasoning","coding"]'::jsonb, 'OpenAI 通用多模态模型家族，涵盖深度推理、多模态交互与工具调用，适合数据整理、编程与方案推演。', '均衡通用、工具调用、原生音视频理解', '生态完善、能力均衡，适合日常综合问答、原型编写与方案推演。', '["通用多模态","工具调用"]'::jsonb, 2, 0),
  ('claude', 'Claude', 'Anthropic', '国际 · 闭源 API', 'coding', 'claude', '/assets/home/Claude图标.svg', '', 'https://www.anthropic.com/', 'Claude 5 系列', '1M Tokens', '文本 / 图像 / 文档', '["coding","reasoning","longdoc"]'::jsonb, 'Anthropic 推理与编码模型家族，以严谨文本分析、长程代码工程与稳定工具执行见长。', '长程代码工程、严谨写作、长文档检索', '在大型代码库重构、细致文本审校与多步骤编程任务中表现稳定。', '["长程编码","高阶推理"]'::jsonb, 3, 0),
  ('deepseek', 'DeepSeek', '深度求索', '国内 · MIT 开放权重', 'coding', 'deepseek', '/assets/home/DeepSeek图标.svg', '', 'https://www.deepseek.com', 'DeepSeek V3 / R1 / V4', '128K–1M Tokens', '文本 / 代码', '["opensource","coding","reasoning"]'::jsonb, '国产开放权重推理大模型代表，基于高效 MoE 架构，支持 MIT 协议自由商用与私有部署。', '数学推导、代码推理、高性价比开放权重', '适合数学物理推导、算法编写、低成本 API 调用与本地化部署。', '["MIT 开源","深度推理"]'::jsonb, 4, 0),
  ('spark', '讯飞星火', '科大讯飞', '国内 · 闭源（端侧部分开源）', 'general', 'spark', '/assets/home/讯飞星火图标.svg', '', 'https://xinghuo.xfyun.cn', '星火 X2.6 系列', '1M Tokens', '文本 / 语音 / 图像', '["voice","longdoc"]'::jsonb, '基于全国产化算力训练的认知大模型，采用 MoE 架构与端云协同方案，深度融合语音识别与教育办公场景。', '多语种与方言语音、教育辅导、办公提效', '适合语音速记、口语评测、国产算力环境部署及校园办公辅助。', '["语音交互","端云协同"]'::jsonb, 5, 0),
  ('doubao', '豆包', '字节跳动', '国内 · 闭源 API', 'general', 'doubao', '/assets/home/豆包图标.png', 'is-round', 'https://www.doubao.com/about', '豆包大模型 1.6 / 2.0', '256K Tokens', '文本 / 图像 / 音频 / 视频', '["multimodal","voice"]'::jsonb, '字节跳动主力通用多模态模型，依托火山引擎提供低延迟高性价比 API，覆盖日常对话、语音陪练与视觉理解。', '低延迟对话、实时语音交互、图文推理', '交互轻快、门槛低，适合日常随身问答、外语口语练习与内容初稿。', '["日常对话","实时语音"]'::jsonb, 6, 0),
  ('qwen', '通义千问', '阿里云', '国内 · 开放权重', 'research', 'qwen', '/assets/home/通义千问图标.svg', 'is-bright', 'https://www.aliyun.com/product/qwen', 'Qwen3 系列', '128K–1M Tokens', '文本 / 图像 / 音频 / 视频', '["opensource","multimodal","coding"]'::jsonb, '全球下载量领先的开源多模态模型家族，覆盖从端侧小参数到旗舰 MoE 的全尺寸权重矩阵。', '全尺寸开放权重、中文增强、端侧部署', '适合需要开源微调、离线工作站运行或中文多模态集成的开发者。', '["开放权重","全尺寸矩阵"]'::jsonb, 7, 0),
  ('glm', 'GLM', '智谱', '国内 · MIT 开放权重', 'general', 'glm', '/assets/home/智谱GLM图标.svg', '', 'https://open.bigmodel.cn', 'GLM-4.5 / GLM-5', '200K–1M Tokens', '文本 / 图像 / 代码', '["opensource","coding","longdoc"]'::jsonb, '源自清华大学知识工程实验室的新一代基座模型，提供 MIT 开放权重版本与完整工具调用能力。', '长上下文工具调用、代码与中文工作流', '适合科研辅助、自动化工具编排以及需 MIT 协议二次开发的场景。', '["MIT 开源","工具编排"]'::jsonb, 8, 0),
  ('kimi', 'Kimi', '月之暗面', '国内 · 开放权重（K2）/ 托管', 'research', 'kimi', '/assets/home/Kimi图标.svg', '', 'https://www.moonshot.cn', 'Kimi K2 / K3 系列', '256K–1M+ Tokens', '文本 / 图像 / 长文档', '["opensource","longdoc","reasoning"]'::jsonb, '专注超长上下文理解与多步骤信息检索的模型家族，K2 系列开放权重，托管版面向长文档深度分析。', '超长文档精读、联网检索、深度思考', '适合一次阅读大量论文、财报或技术规范，并提炼跨文档关键信息。', '["超长上下文","深度检索"]'::jsonb, 9, 0)
on conflict (id) do nothing;

insert into public.science_items (id, title, tag, category, src, width, height, summary, detail_desc, credit, sort_order, likes_count)
values
  ('lab-tiangong', '中国天宫空间站', '中国航天 · CMSE', 'space', '/assets/home/中国天宫空间站全景.jpg', 500, 500, '神舟飞船绕飞拍摄的天宫空间站全景，“T”字构型在地球蓝色大气层上方稳定运行。', '由神舟飞船在轨绕飞拍摄的天宫空间站全景，“T”字基本构型包括天和核心舱以及问天、梦天两个实验舱，长期支持微重力物理、空间材料与生命科学实验。', '影像来源：中国载人航天工程网（CMSE）', 1, 0),
  ('lab-mars-rover', '火星自动巡视器', '行星探测 · Mars Rover', 'space', '/assets/images/火星自动巡视器.jpg', 1920, 1080, '搭载光学相机与光谱仪，在火星古老河床遗迹上自主避障并采集岩石样本。', '巡视器搭载高分辨率导航相机与激光光谱仪，结合机载自主视觉避障算法，可在复杂火星地表自行规划路线并采集古老河床岩芯样本。', '影像来源：美国宇航局（NASA）', 2, 0),
  ('lab-microgravity', '微重力物理实验', '空间站实验舱', 'experiment', '/assets/lab/微重力物理实验.jpg', 1344, 756, '失重环境中浮力对流消失，火焰呈现蓝色球状，液滴依靠表面张力聚成完美球体。', '在持续失重环境中，由于缺乏浮力对流，火焰会呈现罕见的蓝色球状燃烧形态，液滴也在表面张力主导下聚拢成接近完美的球体。', '影像来源：空间站科学实验档案', 3, 0),
  ('lab-antenna', '深空探测通信', '深空测控', 'experiment', '/assets/lab/深空测控天线.jpg', 1920, 1440, '地月通信单程约 1.3 秒，地面巨型抛物面天线与中继星负责接收亿万公里外的微弱信号。', '巨型抛物面射电天线与地月中继星构成跨行星测控网络，负责捕获距离地球数亿公里外的微弱无线电回波信号。', '影像来源：深空测控网络', 4, 0),
  ('lab-wafer', '高精度芯片与硅晶圆', '算力基石 · 半导体', 'compute', '/assets/images/高精度芯片晶圆.jpg', 1024, 768, '纳米级光刻工艺在单晶硅片上雕刻出数百亿晶体管，构成现代人工智能与科学计算的底座。', '现代极紫外（EUV）光刻技术在纯度极高的单晶硅晶圆上蚀刻出数百亿枚纳米晶体管，为大模型训练与科学超算提供算力支撑。', '影像来源：前沿半导体影像库', 5, 0),
  ('lab-quantum', '超导量子计算装置', '前沿计算 · 量子实验', 'compute', '/assets/images/超导量子计算机.jpg', 1024, 674, '科研人员在接近绝对零度的极低温稀释制冷机中调试量子芯片，探索分子模拟等算力边界。', '超导量子芯片须置于接近绝对零度（约 10–15 毫开尔文）的多级稀释制冷机内以抑制热噪声，探索药物分子模拟与复杂组合优化。', '影像来源：量子计算实验室', 6, 0),
  ('lab-euclid', '欧几里得暗宇宙探测器', '深空巡天 · ESA', 'space', '/assets/images/欧几里得暗宇宙探测器.jpg', 1280, 720, '欧空局发射的空间望远镜，在日地 L2 点绘制百亿年尺度的三维宇宙星系图，探索暗物质与暗能量之谜。', '欧空局（ESA）发射的空间望远镜驻留于日地 L2 点，计划观测超过十亿个星系的三维分布与引力透镜畸变，绘制宇宙暗物质与暗能量演进地图。', '影像来源：欧空局（ESA）', 7, 0),
  ('lab-bio', '空间生命科学实验', '空间站生物舱', 'experiment', '/assets/lab/空间生命科学实验.jpg', 1280, 720, '在太空微重力与辐射环境下开展植物培养与细胞观测，探索长期深空驻留的生命保障机制。', '通过在轨道培养箱内观察拟南芥、水稻等植物以及人体细胞的生长变化，为未来长期驻留月球与深空载人飞行积累生命保障数据。', '影像来源：空间生命科学中心', 8, 0),
  ('lab-arm', '具身智能机械臂', '前沿算力 · 具身智能', 'compute', '/assets/images/具身智能机械臂.jpg', 1280, 720, '融合视觉大模型与精密力控算法，使机械臂能够理解自然语言指令并在复杂场景中自主完成灵巧操作。', '融合视觉语言大模型（VLA）与高精度六维力矩传感，使机械臂能够理解自然语言任务指令，在非结构化环境中自主抓取、装配与协同。', '影像来源：具身智能实验室', 9, 0)
on conflict (id) do nothing;

insert into public.chronicle_events (id, year, track, title, description, sort_order)
values
  ('ev-1950', '1950', 'ai', '图灵测试与「机器能否思考」', '艾伦·图灵发表经典论文《计算机器与智能》，首次以可交互的模仿游戏框架定义人工智能评估标准。', 1),
  ('ev-1957', '1957', 'space', '斯普特尼克 1 号开启太空时代', '人类首颗人造地球卫星进入近地轨道并持续发回无线电脉冲信号，宣告航天纪元正式启程。', 2),
  ('ev-1969', '1969', 'space', '阿波罗 11 号载人登月', '人类首次踏上地球以外的天体；机载导航计算机仅数十 KB 内存，却完成了史诗级的地月轨迹计算。', 3),
  ('ev-1977', '1977', 'space', '旅行者 1 号启程飞向星际空间', '携带着镀金唱片驶离太阳系边缘，2026 年 11 月距地球正式突破 1 光日（259 亿公里），至今仍在星际空间传回微弱信号。', 4),
  ('ev-1990', '1990', 'space', '哈勃空间望远镜入轨', '摆脱地球大气层扰动，拍摄了「创生之柱」「哈勃超深空场」等重塑人类宇宙观的标志性影像。', 5),
  ('ev-2003', '2003', 'space', '神舟五号圆梦载人飞天', '杨利伟搭乘神舟五号进入太空，中国成为第三个独立掌握载人航天技术的国家，奠定天宫空间站基石。', 6),
  ('ev-2012', '2012', 'ai', 'AlexNet 引爆深度学习浪潮', '借助 GPU 并行计算在 ImageNet 大赛大幅领先传统方法，推动计算机视觉与科研影像识别跃升。', 7),
  ('ev-2017', '2017', 'ai', 'Transformer 架构诞生', '自注意力机制取代循环结构，让大规模并行训练成为可能，奠定今天所有前沿大语言模型的技术底座。', 8),
  ('ev-2021', '2021', 'space', '中国天宫开建与韦伯望远镜升空', '天和核心舱与韦伯空间望远镜同一年启程，前者构建长期载人太空实验室，后者开启深空红外观测纪元。', 9),
  ('ev-2022', '2022', 'ai', 'ChatGPT 推动对话式大模型普及', '2022 年底 ChatGPT 发布，自然语言交互首次大规模融入普通人的学习与工作，掀起生成式人工智能浪潮。', 10),
  ('ev-2025', '2025', 'ai', 'DeepSeek-R1 与开源推理模型浪潮', '2025 年 1 月 DeepSeek-R1 开源发布，以强化学习激发深度推理能力，与通义千问 Qwen、智谱 GLM 等开源模型共同打破闭源垄断，推动高性价比推理走向普及。', 11),
  ('ev-2025-space', '2025', 'space', '中国天问二号启程探测近地小行星', '2025 年 5 月天问二号成功发射，并于 2026 年 7 月顺利抵达环绕近地小行星 Kamoʻoalewa，开启中国首次小行星采样返回与主带彗星探测之旅。', 12),
  ('ev-2026-space', '2026', 'space', '阿尔忒弥斯 2 号载人绕月与旅行者 1 号突破 1 光日', '2026 年 4 月 NASA 阿尔忒弥斯 2 号完成四人绕月飞行，人类时隔半个多世纪重返地月深空；同年 11 月，旅行者 1 号距地球正式突破 1 光日（约 259 亿公里）。', 13),
  ('ev-2026', '2026', 'ai', '原生多模态理解与自主智能体落地', 'OpenAI GPT-6 系列、Google Gemini Agent、Anthropic Claude 与新一代开源模型共同推动原生音视频理解、长程编程与跨应用任务执行走向实用，AI 从对话工具迈向自主协作者。', 14)
on conflict (id) do nothing;
