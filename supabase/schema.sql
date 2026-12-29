-- 未知象限 3.0 · Supabase PostgreSQL 数据库 Schema 与初始种子数据
-- 在 Supabase 控制台 -> SQL Editor 中整段粘贴运行即可完成云端建表。

create extension if not exists "pgcrypto";

-- 1. AI 模型库
create table if not exists public.ai_models (
  id text primary key,
  name text not null,
  vendor text not null,
  eco text not null default '国内 · 商用',
  category text not null default 'general',
  theme_key text not null default 'deepseek',
  icon text not null,
  icon_class text not null default '',
  url text not null,
  description text not null,
  strength text not null,
  tip text not null,
  tags jsonb not null default '[]'::jsonb,
  scores jsonb not null default '[85,85,85,85,85,85]'::jsonb,
  scene_scores jsonb not null default '{}'::jsonb,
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

-- 4. 用户/访客云端收藏夹（支持 @dnd-kit 拖拽排序）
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

-- 5. 社区点赞记录
create table if not exists public.community_likes (
  owner_id text not null,
  target_type text not null check (target_type in ('model', 'science', 'nasa')),
  target_id text not null,
  created_at timestamptz not null default now(),
  primary key (owner_id, target_type, target_id)
);

-- 6. 观测社区评论区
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

-- 启用 RLS（公共内容可读；若未配置 SERVICE_ROLE_KEY，请在服务端使用安全策略或开启对应策略）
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

-- 初始种子数据（可重复执行，冲突跳过）
insert into public.ai_models (id, name, vendor, eco, category, theme_key, icon, icon_class, url, description, strength, tip, tags, scores, scene_scores, sort_order, likes_count)
values
  ('gemini', 'Gemini', 'Google DeepMind', '国际 · 闭源', 'research', 'gemini', '/assets/home/Gemini图标.svg', '', 'https://www.deepmind.com/', '原生全模态推理模型家族，支持超长上下文与图文音视频联合理解，擅长科研文献分析与复杂工程协同。', '原生全模态、超长上下文、智能体协同', '原生图文音视频联合理解非常出色，适合科研文献分析与跨软件自动化操作。', '["原生全模态","超长上下文"]'::jsonb, '[96,92,90,82,96,80]'::jsonb, '{"multimodal":98,"longdoc":95,"reasoning":91,"coding":88,"voice":84,"opensource":42}'::jsonb, 1, 148),
  ('chatgpt', 'ChatGPT', 'OpenAI', '国际 · 闭源', 'general', 'chatgpt', '/assets/home/ChatGPT图标.svg', 'is-invert', 'https://openai.com/', '兼顾逻辑推理、多模态交互与工具调用的通用模型，能够稳定辅助数据整理、代码编写与日常方案推演。', '均衡通用、工具调用、多模态实测', '生态最完整、综合能力均衡稳定，是日常方案推演与多模态交互的多面手。', '["通用智能体","多模态交互"]'::jsonb, '[95,93,92,84,88,76]'::jsonb, '{"multimodal":96,"reasoning":93,"coding":91,"voice":88,"longdoc":85,"opensource":40}'::jsonb, 2, 162),
  ('claude', 'Claude', 'Anthropic', '国际 · 闭源', 'coding', 'claude', '/assets/home/Claude图标.svg', '', 'https://www.anthropic.com/', '高阶推理与代码模型家族，以细腻严谨的文本分析、长程架构编码与高可靠智能体协同见长。', '长程代码架构、严谨文本、高可靠协作', '在大型代码仓库重构、细腻写作分析与智能体稳定执行上口碑突出。', '["高阶推理","长程编码"]'::jsonb, '[86,94,97,83,93,72]'::jsonb, '{"coding":98,"reasoning":94,"longdoc":92,"multimodal":84,"voice":78,"opensource":38}'::jsonb, 3, 155),
  ('deepseek', 'DeepSeek', '深度求索', '国内 · 开源', 'coding', 'deepseek', '/assets/home/DeepSeek图标.svg', '', 'https://www.deepseek.com', '国产开源推理大模型代表，以高效 MoE 架构与高性价比著称，在数学推导、物理建模与编程中表现突出。', '数学推导、物理建模、高效开源 MoE', '以极高性价比与开放权重闻名，理科推理与算法编程表现尤为亮眼。', '["国产开源","数学推导"]'::jsonb, '[78,96,94,90,86,98]'::jsonb, '{"reasoning":97,"coding":94,"opensource":98,"longdoc":84,"voice":78,"multimodal":72}'::jsonb, 4, 214),
  ('spark', '讯飞星火', '科大讯飞', '国内 · 自主可控', 'general', 'spark', '/assets/home/讯飞星火图标.svg', '', 'https://xinghuo.xfyun.cn', '国产全栈自主可控认知大模型，深度融合语音交互、知识问答、学习辅导与办公提效，贴近教育与日常场景。', '语音交互、教育辅导、办公提效', '国产全栈自主可控代表，语音识别与合成积淀深厚，贴近校园学习与日常办公。', '["语音交互","学习辅导"]'::jsonb, '[85,86,83,96,85,88]'::jsonb, '{"voice":97,"opensource":90,"multimodal":85,"longdoc":84,"reasoning":84,"coding":82}'::jsonb, 5, 173),
  ('doubao', '豆包', '字节跳动', '国内 · 免费友好', 'general', 'doubao', '/assets/home/豆包图标.png', 'is-round', 'https://www.doubao.com/about', '国民级日常智能助手，交互自然流畅，覆盖日常问答、文案写作、英语口语陪练与语音对话，零门槛上手。', '日常对话、口语陪练、文案创作', '响应轻快自然、零门槛上手，非常适合日常问答、英语陪练与手机随身助手。', '["日常对话","语音陪练"]'::jsonb, '[86,82,79,96,82,92]'::jsonb, '{"voice":96,"multimodal":86,"opensource":78,"longdoc":80,"reasoning":79,"coding":76}'::jsonb, 6, 139),
  ('qwen', '通义千问', '阿里云', '国内 · 开源全模态', 'research', 'qwen', '/assets/home/通义千问图标.svg', 'is-bright', 'https://www.aliyun.com/product/qwen', '全球开源生态影响力领先的中文多模态模型家族，覆盖文本、视觉、代码与数学专项模型，兼顾高精度与轻量化部署。', '开源全尺寸矩阵、中文多模态、端侧部署', '从轻量端侧到旗舰模型全覆盖，全球开源社区影响力领先，适合自建与二次开发。', '["开源全模态","中文增强"]'::jsonb, '[90,90,91,93,89,96]'::jsonb, '{"opensource":97,"coding":91,"multimodal":90,"reasoning":89,"longdoc":88,"voice":88}'::jsonb, 7, 128),
  ('glm', 'GLM', '智谱', '国内 · 开源/商用', 'general', 'glm', '/assets/home/智谱GLM图标.svg', '', 'https://open.bigmodel.cn', '源自清华大学知识工程实验室的新一代基座大模型，在中文长文本推理、工具调用与自动化科研工作流领域表现扎实。', '中文长文本、科研工作流、工具编排', '源自清华知识工程实验室，在学术辅助、自动化工作流与政企集成中表现扎实。', '["科研智能体","中文长文本"]'::jsonb, '[86,88,87,92,90,91]'::jsonb, '{"opensource":92,"longdoc":90,"voice":86,"reasoning":87,"coding":86,"multimodal":84}'::jsonb, 8, 96),
  ('kimi', 'Kimi', '月之暗面', '国内 · 商用', 'research', 'kimi', '/assets/home/Kimi图标.svg', '', 'https://www.moonshot.cn', '以超长无损上下文与精准联网搜索著称，擅长一键精读学术论文、整理多份 PDF 资料与提炼重点。', '超长上下文、PDF 精读、联网搜索', '处理几十份论文、长财报或技术文档时非常省心，联网信息提炼准确度高。', '["长文档精读","联网搜索"]'::jsonb, '[82,87,83,93,98,87]'::jsonb, '{"longdoc":99,"voice":88,"reasoning":86,"opensource":78,"coding":81,"multimodal":80}'::jsonb, 9, 134)
on conflict (id) do nothing;

insert into public.science_items (id, title, tag, category, src, width, height, summary, detail_desc, credit, sort_order, likes_count)
values
  ('lab-tiangong', '中国天宫空间站', '中国航天 · CMSE', 'space', '/assets/home/中国天宫空间站全景.jpg', 500, 500, '神舟飞船绕飞拍摄的天宫空间站全景，“T”字构型在地球蓝色大气层上方稳定运行。', '由神舟飞船在轨绕飞拍摄的天宫空间站全景，“T”字基本构型包括天和核心舱以及问天、梦天两个实验舱，长期支持微重力物理、空间材料与生命科学实验。', '影像来源：中国载人航天工程网（CMSE）', 1, 189),
  ('lab-mars-rover', '火星自动巡视器', '行星探测 · Mars Rover', 'space', '/assets/images/火星自动巡视器.jpg', 1920, 1080, '搭载光学相机与光谱仪，在火星古老河床遗迹上自主避障并采集岩石样本。', '巡视器搭载高分辨率导航相机与激光光谱仪，结合机载自主视觉避障算法，可在复杂火星地表自行规划路线并采集古老河床岩芯样本。', '影像来源：美国宇航局（NASA）', 2, 146),
  ('lab-microgravity', '微重力物理实验', '空间站实验舱', 'experiment', '/assets/lab/微重力物理实验.jpg', 1344, 756, '失重环境中浮力对流消失，火焰呈现蓝色球状，液滴依靠表面张力聚成完美球体。', '在持续失重环境中，由于缺乏浮力对流，火焰会呈现罕见的蓝色球状燃烧形态，液滴也在表面张力主导下聚拢成接近完美的球体。', '影像来源：空间站科学实验档案', 3, 112),
  ('lab-antenna', '深空探测通信', '深空测控', 'experiment', '/assets/lab/深空测控天线.jpg', 1920, 1440, '地月通信单程约 1.3 秒，地面巨型抛物面天线与中继星负责接收亿万公里外的微弱信号。', '巨型抛物面射电天线与地月中继星构成跨行星测控网络，负责捕获距离地球数亿公里外的微弱无线电回波信号。', '影像来源：深空测控网络', 4, 88),
  ('lab-wafer', '高精度芯片与硅晶圆', '算力基石 · 半导体', 'compute', '/assets/images/高精度芯片晶圆.jpg', 1024, 768, '纳米级光刻工艺在单晶硅片上雕刻出数百亿晶体管，构成现代人工智能与科学计算的底座。', '现代极紫外（EUV）光刻技术在纯度极高的单晶硅晶圆上蚀刻出数百亿枚纳米晶体管，为大模型训练与科学超算提供算力支撑。', '影像来源：前沿半导体影像库', 5, 131),
  ('lab-quantum', '超导量子计算装置', '前沿计算 · 量子实验', 'compute', '/assets/images/超导量子计算机.jpg', 1024, 674, '科研人员在接近绝对零度的极低温稀释制冷机中调试量子芯片，探索分子模拟等算力边界。', '超导量子芯片须置于接近绝对零度（约 10–15 毫开尔文）的多级稀释制冷机内以抑制热噪声，探索药物分子模拟与复杂组合优化。', '影像来源：量子计算实验室', 6, 157),
  ('lab-euclid', '欧几里得暗宇宙探测器', '深空巡天 · ESA', 'space', '/assets/images/欧几里得暗宇宙探测器.jpg', 1280, 720, '欧空局发射的空间望远镜，在日地 L2 点绘制百亿年尺度的三维宇宙星系图，探索暗物质与暗能量之谜。', '欧空局（ESA）发射的空间望远镜驻留于日地 L2 点，计划观测超过十亿个星系的三维分布与引力透镜畸变，绘制宇宙暗物质与暗能量演进地图。', '影像来源：欧空局（ESA）', 7, 104),
  ('lab-bio', '空间生命科学实验', '空间站生物舱', 'experiment', '/assets/lab/空间生命科学实验.jpg', 1280, 720, '在太空微重力与辐射环境下开展植物培养与细胞观测，探索长期深空驻留的生命保障机制。', '通过在轨道培养箱内观察拟南芥、水稻等植物以及人体细胞的生长变化，为未来长期驻留月球与深空载人飞行积累生命保障数据。', '影像来源：空间生命科学中心', 8, 93),
  ('lab-arm', '具身智能机械臂', '前沿算力 · 具身智能', 'compute', '/assets/images/具身智能机械臂.jpg', 1280, 720, '融合视觉大模型与精密力控算法，使机械臂能够理解自然语言指令并在复杂场景中自主完成灵巧操作。', '融合视觉语言大模型（VLA）与高精度六维力矩传感，使机械臂能够理解自然语言任务指令，在非结构化环境中自主抓取、装配与协同。', '影像来源：具身智能实验室', 9, 121)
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

insert into public.community_comments (id, channel, author_id, author_name, content)
values
  ('cmt-seed-1', 'space', 'seed-1', '林观测', '刚刚用光速通信模拟器试了旅行者 1 号，距地突破 1 光日后往返已经超过 48 小时，难怪深空探测器必须依赖机载自主导航。'),
  ('cmt-seed-2', 'ai', 'seed-2', '陈同学', '平时写物理实验报告和推导公式用 DeepSeek，做英语口语陪练和语音速记用讯飞星火和豆包，选型台的六维雷达很直观。'),
  ('cmt-seed-3', 'feedback', 'seed-3', '星轨旅人', '收藏夹居然支持拖拽排序，整理自己喜欢的深空影像和 AI 模型特别方便，期待后续加入更多太阳系探测器实况数据！')
on conflict (id) do nothing;
