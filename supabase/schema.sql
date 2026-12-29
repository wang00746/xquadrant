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
  ('gemini', 'Gemini', 'Google DeepMind', '国际 · 闭源 API', 'research', 'gemini', '/assets/home/Gemini图标.svg', '', 'https://deepmind.google/models/gemini/', 'Gemini 3 / 4', '1M+ Tokens', '文本 / 图像 / 音频 / 视频', '["multimodal","longdoc","reasoning"]'::jsonb, '从底层就打通图文音视频的原生全模态模型，塞进整段视频或厚重文献也能直接通读理解。', '原生音视频理解、超长上下文、智能体协同', '适合一次扔进长视频、整本 PDF 或科研论文做跨模态梳理与总结。', '["原生全模态","超长上下文"]'::jsonb, 1, 0),
  ('chatgpt', 'ChatGPT', 'OpenAI', '国际 · 闭源 API', 'general', 'chatgpt', '/assets/home/ChatGPT图标.svg', 'is-invert', 'https://openai.com/', 'GPT-6 系列', '约 1M Tokens', '文本 / 图像 / 音频 / 视频', '["multimodal","reasoning","coding"]'::jsonb, '生态最成熟的全能型选手，从日常查资料、写原型代码到音视频实时对话都很顺手。', '均衡通用、工具调用、原生音视频理解', '拿不准该用哪个模型时，它通常是最稳妥、覆盖面最广的起点。', '["通用多模态","工具调用"]'::jsonb, 2, 0),
  ('claude', 'Claude', 'Anthropic', '国际 · 闭源 API', 'coding', 'claude', '/assets/home/Claude图标.svg', '', 'https://www.anthropic.com/', 'Claude 5 系列', '1M Tokens', '文本 / 图像 / 文档', '["coding","reasoning","longdoc"]'::jsonb, '以文风克制和长程代码能力见长，啃大仓库重构、逐行审校复杂逻辑时格外稳当。', '长程代码工程、严谨写作、长文档检索', '写大项目、改复杂 Bug 或打磨长文结构时，它的细致度很有口碑。', '["长程编码","高阶推理"]'::jsonb, 3, 0),
  ('deepseek', 'DeepSeek', '深度求索', '国内 · MIT 开放权重', 'coding', 'deepseek', '/assets/home/DeepSeek图标.svg', '', 'https://www.deepseek.com', 'DeepSeek V3 / R1 / V4', '128K–1M Tokens', '文本 / 代码', '["opensource","coding","reasoning"]'::jsonb, '凭高效 MoE 架构和 MIT 开源协议出圈的国产推理代表，数学推导与代码性价比极高。', '数学推导、代码推理、高性价比开放权重', '推公式、写算法或想低成本接入 API、做私有化部署时很值得一试。', '["MIT 开源","深度推理"]'::jsonb, 4, 0),
  ('spark', '讯飞星火', '科大讯飞', '国内 · 闭源（端侧部分开源）', 'general', 'spark', '/assets/home/讯飞星火图标.svg', '', 'https://xinghuo.xfyun.cn', '星火 X2.6 系列', '1M Tokens', '文本 / 语音 / 图像', '["voice","longdoc"]'::jsonb, '依托国产算力训练，把多年积累的语音识别与教育办公场景融进大模型日常交互里。', '多语种与方言语音、教育辅导、办公提效', '开会速记、方言转写、口语练习以及国产算力环境部署的实用选择。', '["语音交互","端云协同"]'::jsonb, 5, 0),
  ('doubao', '豆包', '字节跳动', '国内 · 闭源 API', 'general', 'doubao', '/assets/home/豆包图标.png', 'is-round', 'https://www.doubao.com/about', '豆包大模型 1.6 / 2.0', '256K Tokens', '文本 / 图像 / 音频 / 视频', '["multimodal","voice"]'::jsonb, '响应轻快、门槛亲民的随身助手，语音对话自然流畅，适合日常随手问和快速出初稿。', '低延迟对话、实时语音交互、图文推理', '手机端随口聊天、练外语口语、拍图问东西，体验轻盈不费劲。', '["日常对话","实时语音"]'::jsonb, 6, 0),
  ('qwen', '通义千问', '阿里云', '国内 · 开放权重', 'research', 'qwen', '/assets/home/通义千问图标.svg', 'is-bright', 'https://www.aliyun.com/product/qwen', 'Qwen3 系列', '128K–1M Tokens', '文本 / 图像 / 音频 / 视频', '["opensource","multimodal","coding"]'::jsonb, '从手机能跑的小模型到旗舰 MoE 全尺寸开源，全球开发者下载量和生态活跃度都在前列。', '全尺寸开放权重、中文增强、端侧部署', '想在自己电脑离线跑模型、微调中文多模态或做端侧集成，选型很灵活。', '["开放权重","全尺寸矩阵"]'::jsonb, 7, 0),
  ('glm', 'GLM', '智谱', '国内 · MIT 开放权重', 'general', 'glm', '/assets/home/智谱GLM图标.svg', '', 'https://open.bigmodel.cn', 'GLM-4.5 / GLM-5', '200K–1M Tokens', '文本 / 图像 / 代码', '["opensource","coding","longdoc"]'::jsonb, '源自清华知识工程系谱，中文长文本与工具调用打磨扎实，并提供 MIT 开放权重版本。', '长上下文工具调用、代码与中文工作流', '适合搭建自动化工具流、科研辅助和需要开源二次开发的团队。', '["MIT 开源","工具编排"]'::jsonb, 8, 0),
  ('kimi', 'Kimi', '月之暗面', '国内 · 开放权重（K2）/ 托管', 'research', 'kimi', '/assets/home/Kimi图标.svg', '', 'https://www.moonshot.cn', 'Kimi K2 / K3 系列', '256K–1M+ Tokens', '文本 / 图像 / 长文档', '["opensource","longdoc","reasoning"]'::jsonb, '靠超长文档精读站稳脚跟，面对一摞 PDF、财报或技术规范也能快速理清脉络。', '超长文档精读、联网检索、深度思考', '丢进去十几份参考资料做交叉对比、查证出处或写综述时很省心。', '["超长上下文","深度检索"]'::jsonb, 9, 0)
on conflict (id) do nothing;

insert into public.science_items (id, title, tag, category, src, width, height, summary, detail_desc, credit, sort_order, likes_count)
values
  ('lab-tiangong', '中国天宫空间站', '中国航天 · CMSE', 'space', '/assets/home/中国天宫空间站全景.jpg', 500, 500, '神舟飞船绕飞拍下的“T”字构型全景，悬浮在地球薄薄的蓝色大气弧线上。', '由神舟飞船在轨绕飞拍摄的天宫空间站全景。“T”字基本构型由天和核心舱与问天、梦天两个实验舱组成，在约 400 公里轨道上长期支撑微重力物理、空间材料与生命科学实验。', '影像来源：中国载人航天工程网（CMSE）', 1, 0),
  ('lab-mars-rover', '火星自动巡视器', '行星探测 · Mars Rover', 'space', '/assets/images/火星自动巡视器.jpg', 1920, 1080, '在火星古老河床遗迹上自己看路避障、钻取岩芯，不必等地球遥控每一步。', '火星巡视器搭载高分辨率立体导航相机与激光光谱仪，配合机载自主视觉避障算法，能够在信号延迟数分钟乃至数十分钟的环境下自行规划路线并采集古老河床岩芯样本。', '影像来源：美国宇航局（NASA）', 2, 0),
  ('lab-microgravity', '微重力物理实验', '空间站实验舱', 'experiment', '/assets/lab/微重力物理实验.jpg', 1344, 756, '离开重力对流后，火焰缩成蓝色圆球，液滴也乖乖聚成几乎完美的球体。', '在持续失重环境中，热空气不再上升形成浮力对流，火焰会呈现罕见的蓝色球状燃烧形态，液滴也在表面张力主导下聚拢成接近完美的球体，为燃烧与流体理论提供纯净实验场。', '影像来源：空间站科学实验档案', 3, 0),
  ('lab-antenna', '深空探测通信', '深空测控', 'experiment', '/assets/lab/深空测控天线.jpg', 1920, 1440, '巨型抛物面天线默默守望深空，打捞百亿公里外弱到难以想象的无线电低语。', '地月通信单程约 1.28 秒，而深空探测器传回地球的无线电信号往往弱到只有几瓦特灯泡散射到全球的面积。巨型抛物面射电天线阵列与中继星共同织就了跨行星测控网络。', '影像来源：深空测控网络', 4, 0),
  ('lab-wafer', '高精度芯片与硅晶圆', '算力基石 · 半导体', 'compute', '/assets/images/高精度芯片晶圆.jpg', 1024, 768, '极紫外光在单晶硅上蚀刻出数百亿晶体管，撑起今天的大模型与科学超算。', '现代极紫外（EUV）光刻技术在纯度极高的单晶硅晶圆上雕刻出数百亿枚纳米级晶体管。每一张望远镜巡天星图和每一轮大模型推理，底层都离不开这片微缩硅基城市。', '影像来源：前沿半导体影像库', 5, 0),
  ('lab-quantum', '超导量子计算装置', '前沿计算 · 量子实验', 'compute', '/assets/images/超导量子计算机.jpg', 1024, 674, '镀金吊灯般的稀释制冷机将芯片冷却到接近绝对零度，探索分子模拟新边界。', '超导量子芯片须置于约 10–15 毫开尔文的极低温稀释制冷机内以抑制热噪声，比星际空间背景辐射还冷得多。研究者正借此探索药物分子模拟与复杂组合优化难题。', '影像来源：量子计算实验室', 6, 0),
  ('lab-euclid', '欧几里得暗宇宙探测器', '深空巡天 · ESA', 'space', '/assets/images/欧几里得暗宇宙探测器.jpg', 1280, 720, '驻留日地 L2 点绘制百亿年三维星系图，为看不见的暗物质与暗能量“显影”。', '欧空局（ESA）发射的空间望远镜驻留于距地球约 150 万公里的日地 L2 点，计划观测超过十亿个星系的三维分布与引力透镜畸变，帮助人类描绘宇宙暗物质与暗能量演进地图。', '影像来源：欧空局（ESA）', 7, 0),
  ('lab-bio', '空间生命科学实验', '空间站生物舱', 'experiment', '/assets/lab/空间生命科学实验.jpg', 1280, 720, '在失重与宇宙辐射环境中种下植物、观察细胞，为未来驻留月球与火星铺路。', '通过在轨道培养箱内记录拟南芥、水稻等植物与人体细胞的生长变化，科研人员得以理解生命如何适应脱离地球引力的环境，为长期深空载人飞行的生命保障系统积累关键数据。', '影像来源：空间生命科学中心', 8, 0),
  ('lab-arm', '具身智能机械臂', '前沿算力 · 具身智能', 'compute', '/assets/images/具身智能机械臂.jpg', 1280, 720, '把视觉语言大模型接上精密力控手指，让机器真正听懂人话并动手干活。', '融合视觉语言动作模型（VLA）与高精度六维力矩传感，使机械臂不再只能死板重复预设轨迹，而能理解自然语言指令，在复杂非结构化环境里自主抓取、装配与协同。', '影像来源：具身智能实验室', 9, 0)
on conflict (id) do nothing;

insert into public.chronicle_events (id, year, track, title, description, sort_order)
values
  ('ev-1950', '1950', 'ai', '图灵测试与「机器能否思考」', '艾伦·图灵发表《计算机器与智能》，首次用一场对话游戏给“机器智能”划出可讨论的标尺。', 1),
  ('ev-1957', '1957', 'space', '斯普特尼克 1 号开启太空时代', '人类第一颗人造卫星进入近地轨道，持续发回清脆的无线电脉冲声，太空纪元正式拉开序幕。', 2),
  ('ev-1969', '1969', 'space', '阿波罗 11 号载人登月', '人类首次踏上地外天体。机载导航计算机内存只有几十 KB，却算准了整趟地月往返轨道。', 3),
  ('ev-1977', '1977', 'space', '旅行者 1 号飞向星际空间', '带着镀金唱片离开太阳系边缘，2026 年 11 月距地正式突破 1 光日（259 亿公里），至今仍在传回信号。', 4),
  ('ev-1990', '1990', 'space', '哈勃空间望远镜入轨', '摆脱大气扰动后，它拍下「创生之柱」「哈勃超深空场」，重塑了整整一代人对宇宙的想象。', 5),
  ('ev-2003', '2003', 'space', '神舟五号圆梦载人飞天', '杨利伟搭乘神舟五号进入太空，中国成为第三个独立掌握载人航天技术的国家。', 6),
  ('ev-2012', '2012', 'ai', 'AlexNet 点燃深度学习浪潮', '借助 GPU 并行算力在 ImageNet 竞赛大幅领跑，推动计算机视觉与科研影像识别跃升。', 7),
  ('ev-2017', '2017', 'ai', 'Transformer 架构诞生', '自注意力机制让大规模并行训练成为可能，奠定了今天所有前沿大语言模型的技术底座。', 8),
  ('ev-2021', '2021', 'space', '中国天宫开建与韦伯望远镜升空', '同一年里，天和核心舱与韦伯空间望远镜先后启程，一个守望近地实验舱，一个凝视宇宙深处。', 9),
  ('ev-2022', '2022', 'ai', 'ChatGPT 让大模型走进日常生活', '2022 年底 ChatGPT 发布，自然语言对话第一次大规模融入普通人的学习、写作与工作。', 10),
  ('ev-2025', '2025', 'ai', 'DeepSeek-R1 与开源推理浪潮', '2025 年 1 月 DeepSeek-R1 开源发布，与 Qwen、GLM 等开源模型共同把高性价比推理带给所有人。', 11),
  ('ev-2025-space', '2025', 'space', '天问二号启程探测近地小行星', '2025 年 5 月发射，2026 年 7 月顺利抵达近地小行星 Kamoʻoalewa，开启中国首次小行星采样返回之旅。', 12),
  ('ev-2026-space', '2026', 'space', '阿尔忒弥斯 2 号绕月与旅行者 1 号突破 1 光日', '2026 年 4 月四人绕月飞行让人类重返地月深空；11 月，旅行者 1 号距地正式跨过 1 光日里程碑。', 13),
  ('ev-2026', '2026', 'ai', '原生多模态与自主智能体落地', 'GPT-6、Gemini Agent、Claude 与新一代开源模型携手推动音视频理解与跨应用执行走向日常实用。', 14)
on conflict (id) do nothing;
