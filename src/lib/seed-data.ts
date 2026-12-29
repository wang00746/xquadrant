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
  flagshipSeries: string;
  contextWindow: string;
  modalities: string;
  capabilities: string[];
  description: string;
  strength: string;
  tip: string;
  tags: string[];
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

export const INITIAL_AI_MODELS: AIModel[] = [
  {
    id: "gemini",
    name: "Gemini",
    vendor: "Google DeepMind",
    eco: "国际 · 闭源 API",
    category: "research",
    themeKey: "gemini",
    icon: "/assets/home/Gemini图标.svg",
    iconClass: "",
    url: "https://deepmind.google/models/gemini/",
    flagshipSeries: "Gemini 3 / 4",
    contextWindow: "1M+ Tokens",
    modalities: "文本 / 图像 / 音频 / 视频",
    capabilities: ["multimodal", "longdoc", "reasoning"],
    description:
      "Google DeepMind 原生全模态模型家族，支持超长上下文与图文音视频联合理解，适合跨模态分析与研究协同。",
    strength: "原生音视频理解、超长上下文、智能体协同",
    tip: "适合处理长篇图文音视频资料、科研文献梳理与多步骤工具调用。",
    tags: ["原生全模态", "超长上下文"],
    sortOrder: 1,
    likesCount: 0,
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    eco: "国际 · 闭源 API",
    category: "general",
    themeKey: "chatgpt",
    icon: "/assets/home/ChatGPT图标.svg",
    iconClass: "is-invert",
    url: "https://openai.com/",
    flagshipSeries: "GPT-6 系列",
    contextWindow: "约 1M Tokens",
    modalities: "文本 / 图像 / 音频 / 视频",
    capabilities: ["multimodal", "reasoning", "coding"],
    description:
      "OpenAI 通用多模态模型家族，涵盖深度推理、多模态交互与工具调用，适合数据整理、编程与方案推演。",
    strength: "均衡通用、工具调用、原生音视频理解",
    tip: "生态完善、能力均衡，适合日常综合问答、原型编写与方案推演。",
    tags: ["通用多模态", "工具调用"],
    sortOrder: 2,
    likesCount: 0,
  },
  {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    eco: "国际 · 闭源 API",
    category: "coding",
    themeKey: "claude",
    icon: "/assets/home/Claude图标.svg",
    iconClass: "",
    url: "https://www.anthropic.com/",
    flagshipSeries: "Claude 5 系列",
    contextWindow: "1M Tokens",
    modalities: "文本 / 图像 / 文档",
    capabilities: ["coding", "reasoning", "longdoc"],
    description:
      "Anthropic 推理与编码模型家族，以严谨文本分析、长程代码工程与稳定工具执行见长。",
    strength: "长程代码工程、严谨写作、长文档检索",
    tip: "在大型代码库重构、细致文本审校与多步骤编程任务中表现稳定。",
    tags: ["长程编码", "高阶推理"],
    sortOrder: 3,
    likesCount: 0,
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    vendor: "深度求索",
    eco: "国内 · MIT 开放权重",
    category: "coding",
    themeKey: "deepseek",
    icon: "/assets/home/DeepSeek图标.svg",
    iconClass: "",
    url: "https://www.deepseek.com",
    flagshipSeries: "DeepSeek V3 / R1 / V4",
    contextWindow: "128K–1M Tokens",
    modalities: "文本 / 代码",
    capabilities: ["opensource", "coding", "reasoning"],
    description:
      "国产开放权重推理大模型代表，基于高效 MoE 架构，支持 MIT 协议自由商用与私有部署。",
    strength: "数学推导、代码推理、高性价比开放权重",
    tip: "适合数学物理推导、算法编写、低成本 API 调用与本地化部署。",
    tags: ["MIT 开源", "深度推理"],
    sortOrder: 4,
    likesCount: 0,
  },
  {
    id: "spark",
    name: "讯飞星火",
    vendor: "科大讯飞",
    eco: "国内 · 闭源（端侧部分开源）",
    category: "general",
    themeKey: "spark",
    icon: "/assets/home/讯飞星火图标.svg",
    iconClass: "",
    url: "https://xinghuo.xfyun.cn",
    flagshipSeries: "星火 X2.6 系列",
    contextWindow: "1M Tokens",
    modalities: "文本 / 语音 / 图像",
    capabilities: ["voice", "longdoc"],
    description:
      "基于全国产化算力训练的认知大模型，采用 MoE 架构与端云协同方案，深度融合语音识别与教育办公场景。",
    strength: "多语种与方言语音、教育辅导、办公提效",
    tip: "适合语音速记、口语评测、国产算力环境部署及校园办公辅助。",
    tags: ["语音交互", "端云协同"],
    sortOrder: 5,
    likesCount: 0,
  },
  {
    id: "doubao",
    name: "豆包",
    vendor: "字节跳动",
    eco: "国内 · 闭源 API",
    category: "general",
    themeKey: "doubao",
    icon: "/assets/home/豆包图标.png",
    iconClass: "is-round",
    url: "https://www.doubao.com/about",
    flagshipSeries: "豆包大模型 1.6 / 2.0",
    contextWindow: "256K Tokens",
    modalities: "文本 / 图像 / 音频 / 视频",
    capabilities: ["multimodal", "voice"],
    description:
      "字节跳动主力通用多模态模型，依托火山引擎提供低延迟高性价比 API，覆盖日常对话、语音陪练与视觉理解。",
    strength: "低延迟对话、实时语音交互、图文推理",
    tip: "交互轻快、门槛低，适合日常随身问答、外语口语练习与内容初稿。",
    tags: ["日常对话", "实时语音"],
    sortOrder: 6,
    likesCount: 0,
  },
  {
    id: "qwen",
    name: "通义千问",
    vendor: "阿里云",
    eco: "国内 · 开放权重",
    category: "research",
    themeKey: "qwen",
    icon: "/assets/home/通义千问图标.svg",
    iconClass: "is-bright",
    url: "https://www.aliyun.com/product/qwen",
    flagshipSeries: "Qwen3 系列",
    contextWindow: "128K–1M Tokens",
    modalities: "文本 / 图像 / 音频 / 视频",
    capabilities: ["opensource", "multimodal", "coding"],
    description:
      "全球下载量领先的开源多模态模型家族，覆盖从端侧小参数到旗舰 MoE 的全尺寸权重矩阵。",
    strength: "全尺寸开放权重、中文增强、端侧部署",
    tip: "适合需要开源微调、离线工作站运行或中文多模态集成的开发者。",
    tags: ["开放权重", "全尺寸矩阵"],
    sortOrder: 7,
    likesCount: 0,
  },
  {
    id: "glm",
    name: "GLM",
    vendor: "智谱",
    eco: "国内 · MIT 开放权重",
    category: "general",
    themeKey: "glm",
    icon: "/assets/home/智谱GLM图标.svg",
    iconClass: "",
    url: "https://open.bigmodel.cn",
    flagshipSeries: "GLM-4.5 / GLM-5",
    contextWindow: "200K–1M Tokens",
    modalities: "文本 / 图像 / 代码",
    capabilities: ["opensource", "coding", "longdoc"],
    description:
      "源自清华大学知识工程实验室的新一代基座模型，提供 MIT 开放权重版本与完整工具调用能力。",
    strength: "长上下文工具调用、代码与中文工作流",
    tip: "适合科研辅助、自动化工具编排以及需 MIT 协议二次开发的场景。",
    tags: ["MIT 开源", "工具编排"],
    sortOrder: 8,
    likesCount: 0,
  },
  {
    id: "kimi",
    name: "Kimi",
    vendor: "月之暗面",
    eco: "国内 · 开放权重（K2）/ 托管",
    category: "research",
    themeKey: "kimi",
    icon: "/assets/home/Kimi图标.svg",
    iconClass: "",
    url: "https://www.moonshot.cn",
    flagshipSeries: "Kimi K2 / K3 系列",
    contextWindow: "256K–1M+ Tokens",
    modalities: "文本 / 图像 / 长文档",
    capabilities: ["opensource", "longdoc", "reasoning"],
    description:
      "专注超长上下文理解与多步骤信息检索的模型家族，K2 系列开放权重，托管版面向长文档深度分析。",
    strength: "超长文档精读、联网检索、深度思考",
    tip: "适合一次阅读大量论文、财报或技术规范，并提炼跨文档关键信息。",
    tags: ["超长上下文", "深度检索"],
    sortOrder: 9,
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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
    likesCount: 0,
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

export const INITIAL_COMMENTS: CommentItem[] = [];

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
