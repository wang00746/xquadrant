export type ModelCategory = "research" | "general" | "coding";
export type ScienceCategory = "space" | "experiment" | "compute";
export type ChronicleTrack = "space" | "ai";
export type CommentChannel = "space" | "ai" | "feedback";
export type LikeTargetType = "model" | "science" | "nasa";

export interface AIModel {
  id: string;
  name: string;
  vendor: string;
  eco: string;
  category: ModelCategory;
  themeKey: string;
  icon: string;
  iconClass: string;
  url: string;
  description: string;
  strength: string;
  tip: string;
  tags: string[];
  scores: [number, number, number, number, number, number];
  sceneScores: Record<string, number>;
  sortOrder: number;
  likesCount: number;
}

export interface ScienceItem {
  id: string;
  title: string;
  tag: string;
  category: ScienceCategory;
  src: string;
  width: number;
  height: number;
  summary: string;
  detailDesc: string;
  credit: string;
  sortOrder: number;
  likesCount: number;
}

export interface ChronicleEvent {
  id: string;
  year: string;
  track: ChronicleTrack;
  title: string;
  description: string;
  sortOrder: number;
}

export interface FavoriteItem {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  img: string;
  isIcon: boolean;
  href: string;
  position: number;
}

export interface CommentItem {
  id: string;
  channel: CommentChannel;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface NasaItem {
  id: string;
  src: string;
  title: string;
  desc: string;
  tag: string;
  date: string;
  credit: string;
}

export interface IssState {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  visibility: string;
  timestamp?: number;
}

export interface LightboxEntry {
  src: string;
  alt?: string;
  tag: string;
  title: string;
  desc: string;
  credit: string;
}

export const RADAR_DIMS = [
  "多模态理解",
  "逻辑推理",
  "代码工程",
  "中文与语音",
  "长文本处理",
  "性价比 / 开源",
] as const;

export const INITIAL_AI_MODELS: AIModel[] = [
  {
    id: "gemini",
    name: "Gemini",
    vendor: "Google DeepMind",
    eco: "国际 · 闭源",
    category: "research",
    themeKey: "gemini",
    icon: "/assets/home/Gemini图标.svg",
    iconClass: "",
    url: "https://www.deepmind.com/",
    description:
      "原生全模态推理模型家族，支持超长上下文与图文音视频联合理解，擅长科研文献分析与复杂工程协同。",
    strength: "原生全模态、超长上下文、智能体协同",
    tip: "原生图文音视频联合理解非常出色，适合科研文献分析与跨软件自动化操作。",
    tags: ["原生全模态", "超长上下文"],
    scores: [96, 92, 90, 82, 96, 80],
    sceneScores: { multimodal: 98, longdoc: 95, reasoning: 91, coding: 88, voice: 84, opensource: 42 },
    sortOrder: 1,
    likesCount: 148,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    eco: "国际 · 闭源",
    category: "general",
    themeKey: "chatgpt",
    icon: "/assets/home/ChatGPT图标.svg",
    iconClass: "is-invert",
    url: "https://openai.com/",
    description:
      "兼顾逻辑推理、多模态交互与工具调用的通用模型，能够稳定辅助数据整理、代码编写与日常方案推演。",
    strength: "均衡通用、工具调用、多模态实测",
    tip: "生态最完整、综合能力均衡稳定，是日常方案推演与多模态交互的多面手。",
    tags: ["通用智能体", "多模态交互"],
    scores: [95, 93, 92, 84, 88, 76],
    sceneScores: { multimodal: 96, reasoning: 93, coding: 91, voice: 88, longdoc: 85, opensource: 40 },
    sortOrder: 2,
    likesCount: 162,
  },
  {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    eco: "国际 · 闭源",
    category: "coding",
    themeKey: "claude",
    icon: "/assets/home/Claude图标.svg",
    iconClass: "",
    url: "https://www.anthropic.com/",
    description:
      "高阶推理与代码模型家族，以细腻严谨的文本分析、长程架构编码与高可靠智能体协同见长。",
    strength: "长程代码架构、严谨文本、高可靠协作",
    tip: "在大型代码仓库重构、细腻写作分析与智能体稳定执行上口碑突出。",
    tags: ["高阶推理", "长程编码"],
    scores: [86, 94, 97, 83, 93, 72],
    sceneScores: { coding: 98, reasoning: 94, longdoc: 92, multimodal: 84, voice: 78, opensource: 38 },
    sortOrder: 3,
    likesCount: 155,
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    vendor: "深度求索",
    eco: "国内 · 开源",
    category: "coding",
    themeKey: "deepseek",
    icon: "/assets/home/DeepSeek图标.svg",
    iconClass: "",
    url: "https://www.deepseek.com",
    description:
      "国产开源推理大模型代表，以高效 MoE 架构与高性价比著称，在数学推导、物理建模与编程中表现突出。",
    strength: "数学推导、物理建模、高效开源 MoE",
    tip: "以极高性价比与开放权重闻名，理科推理与算法编程表现尤为亮眼。",
    tags: ["国产开源", "数学推导"],
    scores: [78, 96, 94, 90, 86, 98],
    sceneScores: { reasoning: 97, coding: 94, opensource: 98, longdoc: 84, voice: 78, multimodal: 72 },
    sortOrder: 4,
    likesCount: 214,
  },
  {
    id: "spark",
    name: "讯飞星火",
    vendor: "科大讯飞",
    eco: "国内 · 自主可控",
    category: "general",
    themeKey: "spark",
    icon: "/assets/home/讯飞星火图标.svg",
    iconClass: "",
    url: "https://xinghuo.xfyun.cn",
    description:
      "国产全栈自主可控认知大模型，深度融合语音交互、知识问答、学习辅导与办公提效，贴近教育与日常场景。",
    strength: "语音交互、教育辅导、办公提效",
    tip: "国产全栈自主可控代表，语音识别与合成积淀深厚，贴近校园学习与日常办公。",
    tags: ["语音交互", "学习辅导"],
    scores: [85, 86, 83, 96, 85, 88],
    sceneScores: { voice: 97, opensource: 90, multimodal: 85, longdoc: 84, reasoning: 84, coding: 82 },
    sortOrder: 5,
    likesCount: 173,
  },
  {
    id: "doubao",
    name: "豆包",
    vendor: "字节跳动",
    eco: "国内 · 免费友好",
    category: "general",
    themeKey: "doubao",
    icon: "/assets/home/豆包图标.png",
    iconClass: "is-round",
    url: "https://www.doubao.com/about",
    description:
      "国民级日常智能助手，交互自然流畅，覆盖日常问答、文案写作、英语口语陪练与语音对话，零门槛上手。",
    strength: "日常对话、口语陪练、文案创作",
    tip: "响应轻快自然、零门槛上手，非常适合日常问答、英语陪练与手机随身助手。",
    tags: ["日常对话", "语音陪练"],
    scores: [86, 82, 79, 96, 82, 92],
    sceneScores: { voice: 96, multimodal: 86, opensource: 78, longdoc: 80, reasoning: 79, coding: 76 },
    sortOrder: 6,
    likesCount: 139,
  },
  {
    id: "qwen",
    name: "通义千问",
    vendor: "阿里云",
    eco: "国内 · 开源全模态",
    category: "research",
    themeKey: "qwen",
    icon: "/assets/home/通义千问图标.svg",
    iconClass: "is-bright",
    url: "https://www.aliyun.com/product/qwen",
    description:
      "全球开源生态影响力领先的中文多模态模型家族，覆盖文本、视觉、代码与数学专项模型，兼顾高精度与轻量化部署。",
    strength: "开源全尺寸矩阵、中文多模态、端侧部署",
    tip: "从轻量端侧到旗舰模型全覆盖，全球开源社区影响力领先，适合自建与二次开发。",
    tags: ["开源全模态", "中文增强"],
    scores: [90, 90, 91, 93, 89, 96],
    sceneScores: { opensource: 97, coding: 91, multimodal: 90, reasoning: 89, longdoc: 88, voice: 88 },
    sortOrder: 7,
    likesCount: 128,
  },
  {
    id: "glm",
    name: "GLM",
    vendor: "智谱",
    eco: "国内 · 开源/商用",
    category: "general",
    themeKey: "glm",
    icon: "/assets/home/智谱GLM图标.svg",
    iconClass: "",
    url: "https://open.bigmodel.cn",
    description:
      "源自清华大学知识工程实验室的新一代基座大模型，在中文长文本推理、工具调用与自动化科研工作流领域表现扎实。",
    strength: "中文长文本、科研工作流、工具编排",
    tip: "源自清华知识工程实验室，在学术辅助、自动化工作流与政企集成中表现扎实。",
    tags: ["科研智能体", "中文长文本"],
    scores: [86, 88, 87, 92, 90, 91],
    sceneScores: { opensource: 92, longdoc: 90, voice: 86, reasoning: 87, coding: 86, multimodal: 84 },
    sortOrder: 8,
    likesCount: 96,
  },
  {
    id: "kimi",
    name: "Kimi",
    vendor: "月之暗面",
    eco: "国内 · 商用",
    category: "research",
    themeKey: "kimi",
    icon: "/assets/home/Kimi图标.svg",
    iconClass: "",
    url: "https://www.moonshot.cn",
    description:
      "以超长无损上下文与精准联网搜索著称，擅长一键精读学术论文、整理多份 PDF 资料与提炼重点。",
    strength: "超长上下文、PDF 精读、联网搜索",
    tip: "处理几十份论文、长财报或技术文档时非常省心，联网信息提炼准确度高。",
    tags: ["长文档精读", "联网搜索"],
    scores: [82, 87, 83, 93, 98, 87],
    sceneScores: { longdoc: 99, voice: 88, reasoning: 86, opensource: 78, coding: 81, multimodal: 80 },
    sortOrder: 9,
    likesCount: 134,
  },
];

export const INITIAL_SCIENCE_ITEMS: ScienceItem[] = [
  {
    id: "lab-tiangong",
    title: "中国天宫空间站",
    tag: "中国航天 · CMSE",
    category: "space",
    src: "/assets/home/中国天宫空间站全景.jpg",
    width: 500,
    height: 500,
    summary: "神舟飞船绕飞拍摄的天宫空间站全景，“T”字构型在地球蓝色大气层上方稳定运行。",
    detailDesc:
      "由神舟飞船在轨绕飞拍摄的天宫空间站全景，“T”字基本构型包括天和核心舱以及问天、梦天两个实验舱，长期支持微重力物理、空间材料与生命科学实验。",
    credit: "影像来源：中国载人航天工程网（CMSE）",
    sortOrder: 1,
    likesCount: 189,
  },
  {
    id: "lab-mars-rover",
    title: "火星自动巡视器",
    tag: "行星探测 · Mars Rover",
    category: "space",
    src: "/assets/images/火星自动巡视器.jpg",
    width: 1920,
    height: 1080,
    summary: "搭载光学相机与光谱仪，在火星古老河床遗迹上自主避障并采集岩石样本。",
    detailDesc:
      "巡视器搭载高分辨率导航相机与激光光谱仪，结合机载自主视觉避障算法，可在复杂火星地表自行规划路线并采集古老河床岩芯样本。",
    credit: "影像来源：美国宇航局（NASA）",
    sortOrder: 2,
    likesCount: 146,
  },
  {
    id: "lab-microgravity",
    title: "微重力物理实验",
    tag: "空间站实验舱",
    category: "experiment",
    src: "/assets/lab/微重力物理实验.jpg",
    width: 1344,
    height: 756,
    summary: "失重环境中浮力对流消失，火焰呈现蓝色球状，液滴依靠表面张力聚成完美球体。",
    detailDesc:
      "在持续失重环境中，由于缺乏浮力对流，火焰会呈现罕见的蓝色球状燃烧形态，液滴也在表面张力主导下聚拢成接近完美的球体。",
    credit: "影像来源：空间站科学实验档案",
    sortOrder: 3,
    likesCount: 112,
  },
  {
    id: "lab-antenna",
    title: "深空探测通信",
    tag: "深空测控",
    category: "experiment",
    src: "/assets/lab/深空测控天线.jpg",
    width: 1920,
    height: 1440,
    summary: "地月通信单程约 1.3 秒，地面巨型抛物面天线与中继星负责接收亿万公里外的微弱信号。",
    detailDesc:
      "巨型抛物面射电天线与地月中继星构成跨行星测控网络，负责捕获距离地球数亿公里外的微弱无线电回波信号。",
    credit: "影像来源：深空测控网络",
    sortOrder: 4,
    likesCount: 88,
  },
  {
    id: "lab-wafer",
    title: "高精度芯片与硅晶圆",
    tag: "算力基石 · 半导体",
    category: "compute",
    src: "/assets/images/高精度芯片晶圆.jpg",
    width: 1024,
    height: 768,
    summary: "纳米级光刻工艺在单晶硅片上雕刻出数百亿晶体管，构成现代人工智能与科学计算的底座。",
    detailDesc:
      "现代极紫外（EUV）光刻技术在纯度极高的单晶硅晶圆上蚀刻出数百亿枚纳米晶体管，为大模型训练与科学超算提供算力支撑。",
    credit: "影像来源：前沿半导体影像库",
    sortOrder: 5,
    likesCount: 131,
  },
  {
    id: "lab-quantum",
    title: "超导量子计算装置",
    tag: "前沿计算 · 量子实验",
    category: "compute",
    src: "/assets/images/超导量子计算机.jpg",
    width: 1024,
    height: 674,
    summary: "科研人员在接近绝对零度的极低温稀释制冷机中调试量子芯片，探索分子模拟等算力边界。",
    detailDesc:
      "超导量子芯片须置于接近绝对零度（约 10–15 毫开尔文）的多级稀释制冷机内以抑制热噪声，探索药物分子模拟与复杂组合优化。",
    credit: "影像来源：量子计算实验室",
    sortOrder: 6,
    likesCount: 157,
  },
  {
    id: "lab-euclid",
    title: "欧几里得暗宇宙探测器",
    tag: "深空巡天 · ESA",
    category: "space",
    src: "/assets/images/欧几里得暗宇宙探测器.jpg",
    width: 1280,
    height: 720,
    summary: "欧空局发射的空间望远镜，在日地 L2 点绘制百亿年尺度的三维宇宙星系图，探索暗物质与暗能量之谜。",
    detailDesc:
      "欧空局（ESA）发射的空间望远镜驻留于日地 L2 点，计划观测超过十亿个星系的三维分布与引力透镜畸变，绘制宇宙暗物质与暗能量演进地图。",
    credit: "影像来源：欧空局（ESA）",
    sortOrder: 7,
    likesCount: 104,
  },
  {
    id: "lab-bio",
    title: "空间生命科学实验",
    tag: "空间站生物舱",
    category: "experiment",
    src: "/assets/lab/空间生命科学实验.jpg",
    width: 1280,
    height: 720,
    summary: "在太空微重力与辐射环境下开展植物培养与细胞观测，探索长期深空驻留的生命保障机制。",
    detailDesc:
      "通过在轨道培养箱内观察拟南芥、水稻等植物以及人体细胞的生长变化，为未来长期驻留月球与深空载人飞行积累生命保障数据。",
    credit: "影像来源：空间生命科学中心",
    sortOrder: 8,
    likesCount: 93,
  },
  {
    id: "lab-arm",
    title: "具身智能机械臂",
    tag: "前沿算力 · 具身智能",
    category: "compute",
    src: "/assets/images/具身智能机械臂.jpg",
    width: 1280,
    height: 720,
    summary: "融合视觉大模型与精密力控算法，使机械臂能够理解自然语言指令并在复杂场景中自主完成灵巧操作。",
    detailDesc:
      "融合视觉语言大模型（VLA）与高精度六维力矩传感，使机械臂能够理解自然语言任务指令，在非结构化环境中自主抓取、装配与协同。",
    credit: "影像来源：具身智能实验室",
    sortOrder: 9,
    likesCount: 121,
  },
];

export const INITIAL_CHRONICLE_EVENTS: ChronicleEvent[] = [
  {
    id: "ev-1950",
    year: "1950",
    track: "ai",
    title: "图灵测试与「机器能否思考」",
    description: "艾伦·图灵发表经典论文《计算机器与智能》，首次以可交互的模仿游戏框架定义人工智能评估标准。",
    sortOrder: 1,
  },
  {
    id: "ev-1957",
    year: "1957",
    track: "space",
    title: "斯普特尼克 1 号开启太空时代",
    description: "人类首颗人造地球卫星进入近地轨道并持续发回无线电脉冲信号，宣告航天纪元正式启程。",
    sortOrder: 2,
  },
  {
    id: "ev-1969",
    year: "1969",
    track: "space",
    title: "阿波罗 11 号载人登月",
    description: "人类首次踏上地球以外的天体；机载导航计算机仅数十 KB 内存，却完成了史诗级的地月轨迹计算。",
    sortOrder: 3,
  },
  {
    id: "ev-1977",
    year: "1977",
    track: "space",
    title: "旅行者 1 号启程飞向星际空间",
    description: "携带着镀金唱片驶离太阳系边缘，2026 年 11 月距地球正式突破 1 光日（259 亿公里），至今仍在星际空间传回微弱信号。",
    sortOrder: 4,
  },
  {
    id: "ev-1990",
    year: "1990",
    track: "space",
    title: "哈勃空间望远镜入轨",
    description: "摆脱地球大气层扰动，拍摄了「创生之柱」「哈勃超深空场」等重塑人类宇宙观的标志性影像。",
    sortOrder: 5,
  },
  {
    id: "ev-2003",
    year: "2003",
    track: "space",
    title: "神舟五号圆梦载人飞天",
    description: "杨利伟搭乘神舟五号进入太空，中国成为第三个独立掌握载人航天技术的国家，奠定天宫空间站基石。",
    sortOrder: 6,
  },
  {
    id: "ev-2012",
    year: "2012",
    track: "ai",
    title: "AlexNet 引爆深度学习浪潮",
    description: "借助 GPU 并行计算在 ImageNet 大赛大幅领先传统方法，推动计算机视觉与科研影像识别跃升。",
    sortOrder: 7,
  },
  {
    id: "ev-2017",
    year: "2017",
    track: "ai",
    title: "Transformer 架构诞生",
    description: "自注意力机制取代循环结构，让大规模并行训练成为可能，奠定今天所有前沿大语言模型的技术底座。",
    sortOrder: 8,
  },
  {
    id: "ev-2021",
    year: "2021",
    track: "space",
    title: "中国天宫开建与韦伯望远镜升空",
    description: "天和核心舱与韦伯空间望远镜同一年启程，前者构建长期载人太空实验室，后者开启深空红外观测纪元。",
    sortOrder: 9,
  },
  {
    id: "ev-2022",
    year: "2022",
    track: "ai",
    title: "ChatGPT 推动对话式大模型普及",
    description: "2022 年底 ChatGPT 发布，自然语言交互首次大规模融入普通人的学习与工作，掀起生成式人工智能浪潮。",
    sortOrder: 10,
  },
  {
    id: "ev-2025",
    year: "2025",
    track: "ai",
    title: "DeepSeek-R1 与开源推理模型浪潮",
    description: "2025 年 1 月 DeepSeek-R1 开源发布，以强化学习激发深度推理能力，与通义千问 Qwen、智谱 GLM 等开源模型共同打破闭源垄断，推动高性价比推理走向普及。",
    sortOrder: 11,
  },
  {
    id: "ev-2025-space",
    year: "2025",
    track: "space",
    title: "中国天问二号启程探测近地小行星",
    description: "2025 年 5 月天问二号成功发射，并于 2026 年 7 月顺利抵达环绕近地小行星 Kamoʻoalewa，开启中国首次小行星采样返回与主带彗星探测之旅。",
    sortOrder: 12,
  },
  {
    id: "ev-2026-space",
    year: "2026",
    track: "space",
    title: "阿尔忒弥斯 2 号载人绕月与旅行者 1 号突破 1 光日",
    description: "2026 年 4 月 NASA 阿尔忒弥斯 2 号完成四人绕月飞行，人类时隔半个多世纪重返地月深空；同年 11 月，旅行者 1 号距地球正式突破 1 光日（约 259 亿公里）。",
    sortOrder: 13,
  },
  {
    id: "ev-2026",
    year: "2026",
    track: "ai",
    title: "原生多模态理解与自主智能体落地",
    description: "OpenAI GPT-6 系列、Google Gemini Agent、Anthropic Claude 与新一代开源模型共同推动原生音视频理解、长程编程与跨应用任务执行走向实用，AI 从对话工具迈向自主协作者。",
    sortOrder: 14,
  },
];

export const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: "cmt-seed-1",
    channel: "space",
    authorId: "seed-1",
    authorName: "林观测",
    content: "刚刚用光速通信模拟器试了旅行者 1 号，距地突破 1 光日后往返已经超过 48 小时，难怪深空探测器必须依赖机载自主导航。",
    createdAt: "2026-12-28T14:20:00.000Z",
  },
  {
    id: "cmt-seed-2",
    channel: "ai",
    authorId: "seed-2",
    authorName: "陈同学",
    content: "平时写物理实验报告和推导公式用 DeepSeek，做英语口语陪练和语音速记用讯飞星火和豆包，选型台的六维雷达很直观。",
    createdAt: "2026-12-29T02:45:00.000Z",
  },
  {
    id: "cmt-seed-3",
    channel: "feedback",
    authorId: "seed-3",
    authorName: "星轨旅人",
    content: "收藏夹居然支持拖拽排序，整理自己喜欢的深空影像和 AI 模型特别方便，期待后续加入更多太阳系探测器实况数据！",
    createdAt: "2026-12-29T06:15:00.000Z",
  },
];

export const BANNER_DETAILS: LightboxEntry[] = [
  {
    src: "/assets/home/鹰星云创生之柱.jpg",
    alt: "NASA 鹰星云创生之柱",
    tag: "深空观测 · JWST 近红外",
    title: "鹰星云 · 创生之柱（M16）",
    desc: "创生之柱位于巨蛇座鹰星云（M16）中心，距离地球约 6,500 光年。詹姆斯·韦伯空间望远镜利用近红外相机（NIRCam）穿透厚重的星际气体与尘埃柱，清晰显现出柱体边缘正在引力作用下坍缩成型的新生恒星群与红色喷流，帮助天文学家精确测算恒星诞生速率与分子云演化过程。",
    credit: "影像来源：美国宇航局（NASA） / 欧空局（ESA） / 加空局（CSA） / 太空望远镜科学研究所（STScI）",
  },
  {
    src: "/assets/home/近地轨道与蓝色地平线.jpg",
    alt: "近地轨道空间站与蓝色地球地平线",
    tag: "载人航天 · 近地轨道",
    title: "近地轨道 · 400 公里上空的蓝色地平线",
    desc: "空间站在距地表约 400 公里的近地轨道上以约 7.66 km/s 的速度高速绕地运行，接近第一宇宙速度。每 90 分钟完成一圈绕飞，这意味着舱内航天员每昼夜会经历约 16 次日出与日落。蔚蓝色弧线是包裹地球的稀薄大气层，空间站持续以此为窗口开展地球气候、海洋与空间环境观测。",
    credit: "影像来源：美国宇航局地球观测站（NASA Earth Observatory） / 国际空间站（ISS）",
  },
  {
    src: "/assets/home/科学计算超算集群.jpg",
    alt: "高性能超算集群与人工智能算力中心",
    tag: "前沿算力 · AI 科学发现",
    title: "科学计算集群 · 从原始观测到智能推理",
    desc: "现代深空巡天望远镜每晚会回传数 TB 甚至 PB 级的原始观测影像，单靠人工肉眼难以在海量数据中及时捕捉瞬变天体与微弱信号。依托大规模 GPU 并行超算集群与深度学习模型，科研团队能够在极短时间内完成去噪、星系分类、引力波信号匹配及系外行星凌星候选体筛查。",
    credit: "影像来源：科学计算与深空数据中心",
  },
];

export const SPACE_HERO_DETAIL: LightboxEntry = {
  src: "/assets/home/韦伯空间望远镜.jpg",
  alt: "詹姆斯·韦伯空间望远镜",
  tag: "深空观测 · JWST",
  title: "詹姆斯·韦伯空间望远镜",
  desc: "作为哈勃空间望远镜的继任者，韦伯配备直径 6.5 米的 18 片镀金铍金属六边形主镜，运行于距地球约 150 万公里的日地拉格朗日 L2 点。凭借极低温红外探测能力，它能穿过厚重尘埃直击宇宙大爆炸后最早一批星系与系外行星大气成分。",
  credit: "影像来源：美国宇航局（NASA） / 欧空局（ESA） / 加空局（CSA）",
};

export const NASA_FALLBACK_ITEMS: NasaItem[] = [
  {
    id: "nasa-fb-1",
    src: "/assets/home/鹰星云创生之柱.jpg",
    title: "鹰星云 · 创生之柱",
    desc: "距离地球约 6,500 光年，韦伯望远镜近红外相机记录正在诞生的新生恒星群。",
    tag: "精选馆藏 · JWST",
    date: "2022-10-19",
    credit: "NASA / ESA / CSA / STScI",
  },
  {
    id: "nasa-fb-2",
    src: "/assets/home/韦伯空间望远镜.jpg",
    title: "詹姆斯·韦伯主镜总装",
    desc: "18 片镀金铍金属六边形主镜在洁净室内完成拼接校准，准备飞赴 L2 点。",
    tag: "精选馆藏 · 航天器",
    date: "2021-12-25",
    credit: "NASA / JWST",
  },
  {
    id: "nasa-fb-3",
    src: "/assets/home/近地轨道与蓝色地平线.jpg",
    title: "近地轨道蓝色地平线",
    desc: "从 400 公里轨道俯瞰地球稀薄大气弧线，展现空间站日常观测视角。",
    tag: "精选馆藏 · 近地轨道",
    date: "2024-06-08",
    credit: "NASA Earth Observatory",
  },
];

export const LAB_PLANETS = [
  { name: "地球", g: 9.8, note: "熟悉的 1 倍标准重力环境。" },
  { name: "月球", g: 1.62, note: "约为地球的六分之一，弹跳轻松跃升 6 倍。" },
  { name: "火星", g: 3.7, note: "约为地球的 0.38 倍，未来人类移居首要目标。" },
  { name: "水星", g: 3.7, note: "密度极大，体积虽小表面重力却接近火星。" },
  { name: "土星", g: 10.44, note: "虽为巨行星，但平均密度甚至小于液态水。" },
  { name: "木星", g: 24.79, note: "约为地球的 2.53 倍，太阳系引力最强行星。" },
];

export const COMMS_TARGETS = {
  moon: { name: "月球", dist: "384,400 km", oneWay: "1.28 秒", roundTrip: "2.56 秒", color: "#cbd5e1", dur: 1.4 },
  mars: { name: "火星（近距）", dist: "78,000,000 km", oneWay: "4 分 20 秒", roundTrip: "8 分 40 秒", color: "#d97757", dur: 2.0 },
  jupiter: { name: "木星", dist: "628,730,000 km", oneWay: "34 分 57 秒", roundTrip: "1 小时 10 分", color: "#e5b587", dur: 2.4 },
  pluto: { name: "冥王星", dist: "5,906,000,000 km", oneWay: "5 小时 28 分", roundTrip: "10 小时 56 分", color: "#94a3b8", dur: 2.8 },
  voyager: { name: "旅行者 1 号", dist: "25,960,000,000 km", oneWay: "24 小时 03 分", roundTrip: "48 小时 06 分", color: "#2dd4bf", dur: 3.2 },
  proxima: { name: "比邻星", dist: "4.24 光年", oneWay: "4.24 年", roundTrip: "8.48 年", color: "#f87171", dur: 3.8 },
} as const;

export const FUSION_TOPICS = [
  {
    tag: "深空红外观测 × 光谱解码",
    isCyan: false,
    title: "韦伯红外光谱的 AI 自动分析",
    desc: "面对系外行星极微弱的透射光谱信号，神经网络可在数分钟内完成大气水蒸气、二氧化碳与甲烷特征反演，极大缩短候选宜居行星筛选周期。",
  },
  {
    tag: "行星探测 × 机载自主导航",
    isCyan: true,
    title: "火星巡视器的自主视觉避障",
    desc: "由于地火通信存在数分钟至数十分钟单程延迟，火星车必须借助机载视觉算法实时识别砾石、陡坡与沙坑，自主规划安全行驶路径。",
  },
  {
    tag: "射电天文 × 信号筛选",
    isCyan: false,
    title: "中国天眼 FAST 捕捉快速射电暴",
    desc: "500 米口径球面射电望远镜每天产生海量观测数据，AI 脉冲筛选算法从亿万级噪声中精准打捞毫秒级神秘射电暴（FRB）信号。",
  },
  {
    tag: "载人航天 × 具身智能",
    isCyan: true,
    title: "空间站机械臂与在轨维护辅助",
    desc: "结合视觉感知与精密力控模型，智能机械臂可辅助航天员进行舱外设备巡检、载荷转位与精细维修，降低长期深空任务的出舱风险。",
  },
];
