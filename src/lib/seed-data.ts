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

export interface AIModelInsight {
  highlights: string[];
  caveats: string[];
  bestFor: string;
}

export interface TaskRecommendation {
  id: string;
  title: string;
  desc: string;
  recommendedIds: string[];
  reason: string;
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
  rawEnTitle?: string;
  rawEnDesc?: string;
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
  rawEnTitle?: string;
  rawEnDesc?: string;
  credit: string;
}

export interface FusionTopic {
  id: string;
  tag: string;
  isGold: boolean;
  title: string;
  desc: string;
  metrics: Array<{ label: string; value: string }>;
  article: string[];
  sourceNote: string;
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
      "从底层就打通图文音视频的原生全模态模型，塞进整段视频或厚重文献也能直接通读理解。",
    strength: "原生音视频理解、超长上下文、智能体协同",
    tip: "适合一次扔进长视频、整本 PDF 或科研论文做跨模态梳理与总结。",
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
      "生态最成熟的全能型选手，从日常查资料、写原型代码到音视频实时对话都很顺手。",
    strength: "均衡通用、工具调用、原生音视频理解",
    tip: "拿不准该用哪个模型时，它通常是最稳妥、覆盖面最广的起点。",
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
      "以文风克制和长程代码能力见长，啃大仓库重构、逐行审校复杂逻辑时格外稳当。",
    strength: "长程代码工程、严谨写作、长文档检索",
    tip: "写大项目、改复杂 Bug 或打磨长文结构时，它的细致度很有口碑。",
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
      "凭高效 MoE 架构和 MIT 开源协议出圈的国产推理代表，数学推导与代码性价比极高。",
    strength: "数学推导、代码推理、高性价比开放权重",
    tip: "推公式、写算法或想低成本接入 API、做私有化部署时很值得一试。",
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
      "依托国产算力训练，把多年积累的语音识别与教育办公场景融进大模型日常交互里。",
    strength: "多语种与方言语音、教育辅导、办公提效",
    tip: "开会速记、方言转写、口语练习以及国产算力环境部署的实用选择。",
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
      "响应轻快、门槛亲民的随身助手，语音对话自然流畅，适合日常随手问和快速出初稿。",
    strength: "低延迟对话、实时语音交互、图文推理",
    tip: "手机端随口聊天、练外语口语、拍图问东西，体验轻盈不费劲。",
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
      "从手机能跑的小模型到旗舰 MoE 全尺寸开源，全球开发者下载量和生态活跃度都在前列。",
    strength: "全尺寸开放权重、中文增强、端侧部署",
    tip: "想在自己电脑离线跑模型、微调中文多模态或做端侧集成，选型很灵活。",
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
      "源自清华知识工程系谱，中文长文本与工具调用打磨扎实，并提供 MIT 开放权重版本。",
    strength: "长上下文工具调用、代码与中文工作流",
    tip: "适合搭建自动化工具流、科研辅助和需要开源二次开发的团队。",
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
      "靠超长文档精读站稳脚跟，面对一摞 PDF、财报或技术规范也能快速理清脉络。",
    strength: "超长文档精读、联网检索、深度思考",
    tip: "丢进去十几份参考资料做交叉对比、查证出处或写综述时很省心。",
    tags: ["超长上下文", "深度检索"],
    sortOrder: 9,
    likesCount: 0,
  },
];

export const AI_MODEL_INSIGHTS: Record<string, AIModelInsight> = {
  gemini: {
    highlights: [
      "原生支持文本、图片、音频、视频联合输入，不必把视频硬拆成字幕。",
      "百万级上下文窗口，可同时梳理多篇论文、代码目录或长会议录像。",
      "与 Google 搜索、文档和智能体生态联动顺畅。",
    ],
    caveats: [
      "闭源托管模型，无法像开源权重那样私有离线部署。",
      "国内直连访问网络门槛较高，需通过合规国际环境或云服务调用。",
    ],
    bestFor: "重度音视频理解、跨模态科研分析与超长资料汇总。",
  },
  chatgpt: {
    highlights: [
      "综合能力均衡，写作、编程、数据分析和实时语音都能保持高水平。",
      "工具调用、网页检索与多模态生态非常成熟，上手门槛最低。",
      "社区教程、插件与第三方兼容工具最为丰富。",
    ],
    caveats: [
      "闭源模型，高阶旗舰档位订阅与 API 费用相对偏高。",
      "默认语气有时偏圆滑，严谨审校场景需要明确提示约束。",
    ],
    bestFor: "想找一个日常通吃、省心顺手的主力 AI 助手。",
  },
  claude: {
    highlights: [
      "长程代码工程与跨文件重构口碑突出，较少“改一半忘前文”。",
      "中文与英文写作自然克制，适合技术文档、审校和逻辑梳理。",
      "对复杂指令和约束条件的遵循度稳定。",
    ],
    caveats: [
      "原生音视频生成与实时语音能力相对弱于全模态竞品。",
      "闭源服务，对不同地区账号风控与并发配额管理较严格。",
    ],
    bestFor: "软件工程开发、复杂 Bug 排查与高质量长文审校。",
  },
  deepseek: {
    highlights: [
      "采用 MIT 开放权重协议，允许自由商用、微调与私有化部署。",
      "推理链清晰，数学、物理推导与算法编程实力在同价位非常能打。",
      "官方与第三方云端 API 价格极具亲和力，适合开发者高频调用。",
    ],
    caveats: [
      "主力旗舰聚焦文本与代码，原生音视频多模态覆盖不如综合巨头。",
      "本地完整部署大参数 MoE 版本对显存和硬件要求极高。",
    ],
    bestFor: "数学与算法推理、高性价比 API 接入与开源私有部署。",
  },
  spark: {
    highlights: [
      "多语种、多方言语音识别与合成积淀深厚，转写和口语体验出色。",
      "基于国产化算力训练，满足政企、高校对自主可控环境的诉求。",
      "教育批改、课堂辅助与公文办公场景落地成熟。",
    ],
    caveats: [
      "旗舰主模型以闭源托管为主，开源生态规模小于 Qwen 与 DeepSeek。",
      "在重度英文代码工程与国际工具生态里声量相对温和。",
    ],
    bestFor: "中文语音速记、教育学习辅助与国产算力部署场景。",
  },
  doubao: {
    highlights: [
      "端到端响应速度快，实时语音交互自然，有接近真人的对话节奏。",
      "普通用户零门槛免费使用体验轻快，火山引擎 API 单价也较低。",
      "覆盖图文问答、视频理解与日常内容创作。",
    ],
    caveats: [
      "闭源 API，无法自行下载完整权重做离线微调。",
      "面对超复杂多文件软件工程，严谨度与长程稳定性略逊于代码专精模型。",
    ],
    bestFor: "手机端随身问答、外语口语陪练与轻快内容初稿。",
  },
  qwen: {
    highlights: [
      "提供从端侧小参数到大型 MoE 的全尺寸开放权重，丰俭由人。",
      "覆盖文本、视觉、音频与编程分支，中文与多语言表现均衡。",
      "在 Ollama、vLLM 等本地推理框架中支持完善，开箱即用。",
    ],
    caveats: [
      "子型号分支众多（VL/Coder/Omni/Max），新手选型时需先看清版本。",
      "极小参数端侧版本适合摘要分类，复杂推理仍需调用大参数档位。",
    ],
    bestFor: "个人电脑离线部署、开源模型微调与中文多模态集成。",
  },
  glm: {
    highlights: [
      "新一代版本提供 MIT 开放权重，支持企业与研究者合规二次开发。",
      "中文语境理解细腻，在工具调用与长流程工作流编排上表现扎实。",
      "开放平台提供免费入门档位与清晰的中文文档。",
    ],
    caveats: [
      "海外英文开发者社区热度相对低于头部国际模型。",
      "原生实时语音与视频生成生态仍在持续完善中。",
    ],
    bestFor: "科研工作流搭建、工具编排 Agent 与开源商用开发。",
  },
  kimi: {
    highlights: [
      "超长文档解析与跨段落信息对齐体验顺滑，适合批量读 PDF。",
      "联网检索与深度思考链路清晰，查资料习惯标出参考线索。",
      "K2 系列开放权重，兼顾托管长文体验与开源开发者需求。",
    ],
    caveats: [
      "原生音频与视频处理能力不是最核心的主打方向。",
      "日常轻量对话或超低延迟语音陪练不如轻快型产品省心。",
    ],
    bestFor: "一次精读大量论文、财报、合同与技术规范。",
  },
};

export const TASK_RECOMMENDATIONS: TaskRecommendation[] = [
  {
    id: "task-coding",
    title: "写代码与工程重构",
    desc: "改老项目、查复杂 Bug、推算法或做多文件联动修改。",
    recommendedIds: ["claude", "deepseek", "chatgpt"],
    reason: "Claude 擅长长程代码工程与细节审校；DeepSeek 推理强且 API 便宜；ChatGPT 工具生态最全。",
  },
  {
    id: "task-longdoc",
    title: "读论文与啃长文档",
    desc: "一次丢进几十页 PDF、财报、实验记录或整段课程录像。",
    recommendedIds: ["gemini", "kimi", "claude"],
    reason: "Gemini 原生通吃音视频与长文；Kimi 专注长文档检索与出处对齐；Claude 严谨提炼能力稳定。",
  },
  {
    id: "task-daily",
    title: "日常问答与语音陪练",
    desc: "手机随口问问题、练外语口语、开会转写与日常提效。",
    recommendedIds: ["doubao", "spark", "chatgpt"],
    reason: "豆包低延迟语音自然流畅；讯飞星火方言与教育场景扎实；ChatGPT 综合体验均衡。",
  },
  {
    id: "task-local",
    title: "开源权重与本地部署",
    desc: "想保护隐私在自己电脑离线跑，或基于 MIT 协议微调商用。",
    recommendedIds: ["deepseek", "qwen", "glm"],
    reason: "DeepSeek 与 GLM 提供 MIT 开放权重；通义千问尺寸矩阵最齐，小显存笔记本也能挑到合适版本。",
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
    summary: "神舟飞船绕飞拍下的“T”字构型全景，悬浮在地球薄薄的蓝色大气弧线上。",
    detailDesc:
      "由神舟飞船在轨绕飞拍摄的天宫空间站全景。“T”字基本构型由天和核心舱与问天、梦天两个实验舱组成，在约 400 公里轨道上长期支撑微重力物理、空间材料与生命科学实验。",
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
    summary: "在火星古老河床遗迹上自己看路避障、钻取岩芯，不必等地球遥控每一步。",
    detailDesc:
      "火星巡视器搭载高分辨率立体导航相机与激光光谱仪，配合机载自主视觉避障算法，能够在信号延迟数分钟乃至数十分钟的环境下自行规划路线并采集古老河床岩芯样本。",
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
    summary: "离开重力对流后，火焰缩成蓝色圆球，液滴也乖乖聚成几乎完美的球体。",
    detailDesc:
      "在持续失重环境中，热空气不再上升形成浮力对流，火焰会呈现罕见的蓝色球状燃烧形态，液滴也在表面张力主导下聚拢成接近完美的球体，为燃烧与流体理论提供纯净实验场。",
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
    summary: "巨型抛物面天线默默守望深空，打捞百亿公里外弱到难以想象的无线电低语。",
    detailDesc:
      "地月通信单程约 1.28 秒，而深空探测器传回地球的无线电信号往往弱到只有几瓦特灯泡散射到全球的面积。巨型抛物面射电天线阵列与中继星共同织就了跨行星测控网络。",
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
    summary: "极紫外光在单晶硅上蚀刻出数百亿晶体管，撑起今天的大模型与科学超算。",
    detailDesc:
      "现代极紫外（EUV）光刻技术在纯度极高的单晶硅晶圆上雕刻出数百亿枚纳米级晶体管。每一张望远镜巡天星图和每一轮大模型推理，底层都离不开这片微缩硅基城市。",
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
    summary: "镀金吊灯般的稀释制冷机将芯片冷却到接近绝对零度，探索分子模拟新边界。",
    detailDesc:
      "超导量子芯片须置于约 10–15 毫开尔文的极低温稀释制冷机内以抑制热噪声，比星际空间背景辐射还冷得多。研究者正借此探索药物分子模拟与复杂组合优化难题。",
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
    summary: "驻留日地 L2 点绘制百亿年三维星系图，为看不见的暗物质与暗能量“显影”。",
    detailDesc:
      "欧空局（ESA）发射的空间望远镜驻留于距地球约 150 万公里的日地 L2 点，计划观测超过十亿个星系的三维分布与引力透镜畸变，帮助人类描绘宇宙暗物质与暗能量演进地图。",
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
    summary: "在失重与宇宙辐射环境中种下植物、观察细胞，为未来驻留月球与火星铺路。",
    detailDesc:
      "通过在轨道培养箱内记录拟南芥、水稻等植物与人体细胞的生长变化，科研人员得以理解生命如何适应脱离地球引力的环境，为长期深空载人飞行的生命保障系统积累关键数据。",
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
    summary: "把视觉语言大模型接上精密力控手指，让机器真正听懂人话并动手干活。",
    detailDesc:
      "融合视觉语言动作模型（VLA）与高精度六维力矩传感，使机械臂不再只能死板重复预设轨迹，而能理解自然语言指令，在复杂非结构化环境里自主抓取、装配与协同。",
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
    description: "艾伦·图灵发表《计算机器与智能》，首次用一场对话游戏给“机器智能”划出可讨论的标尺。",
    sortOrder: 1,
  },
  {
    id: "ev-1957",
    year: "1957",
    track: "space",
    title: "斯普特尼克 1 号开启太空时代",
    description: "人类第一颗人造卫星进入近地轨道，持续发回清脆的无线电脉冲声，太空纪元正式拉开序幕。",
    sortOrder: 2,
  },
  {
    id: "ev-1969",
    year: "1969",
    track: "space",
    title: "阿波罗 11 号载人登月",
    description: "人类首次踏上地外天体。机载导航计算机内存只有几十 KB，却算准了整趟地月往返轨道。",
    sortOrder: 3,
  },
  {
    id: "ev-1977",
    year: "1977",
    track: "space",
    title: "旅行者 1 号飞向星际空间",
    description: "带着镀金唱片离开太阳系边缘，2026 年 11 月距地正式突破 1 光日（259 亿公里），至今仍在传回信号。",
    sortOrder: 4,
  },
  {
    id: "ev-1990",
    year: "1990",
    track: "space",
    title: "哈勃空间望远镜入轨",
    description: "摆脱大气扰动后，它拍下「创生之柱」「哈勃超深空场」，重塑了整整一代人对宇宙的想象。",
    sortOrder: 5,
  },
  {
    id: "ev-2003",
    year: "2003",
    track: "space",
    title: "神舟五号圆梦载人飞天",
    description: "杨利伟搭乘神舟五号进入太空，中国成为第三个独立掌握载人航天技术的国家。",
    sortOrder: 6,
  },
  {
    id: "ev-2012",
    year: "2012",
    track: "ai",
    title: "AlexNet 点燃深度学习浪潮",
    description: "借助 GPU 并行算力在 ImageNet 竞赛大幅领跑，推动计算机视觉与科研影像识别跃升。",
    sortOrder: 7,
  },
  {
    id: "ev-2017",
    year: "2017",
    track: "ai",
    title: "Transformer 架构诞生",
    description: "自注意力机制让大规模并行训练成为可能，奠定了今天所有前沿大语言模型的技术底座。",
    sortOrder: 8,
  },
  {
    id: "ev-2021",
    year: "2021",
    track: "space",
    title: "中国天宫开建与韦伯望远镜升空",
    description: "同一年里，天和核心舱与韦伯空间望远镜先后启程，一个守望近地实验舱，一个凝视宇宙深处。",
    sortOrder: 9,
  },
  {
    id: "ev-2022",
    year: "2022",
    track: "ai",
    title: "ChatGPT 让大模型走进日常生活",
    description: "2022 年底 ChatGPT 发布，自然语言对话第一次大规模融入普通人的学习、写作与工作。",
    sortOrder: 10,
  },
  {
    id: "ev-2025",
    year: "2025",
    track: "ai",
    title: "DeepSeek-R1 与开源推理浪潮",
    description: "2025 年 1 月 DeepSeek-R1 开源发布，与 Qwen、GLM 等开源模型共同把高性价比推理带给所有人。",
    sortOrder: 11,
  },
  {
    id: "ev-2025-space",
    year: "2025",
    track: "space",
    title: "天问二号启程探测近地小行星",
    description: "2025 年 5 月发射，2026 年 7 月顺利抵达近地小行星 Kamoʻoalewa，开启中国首次小行星采样返回之旅。",
    sortOrder: 12,
  },
  {
    id: "ev-2026-space",
    year: "2026",
    track: "space",
    title: "阿尔忒弥斯 2 号绕月与旅行者 1 号突破 1 光日",
    description: "2026 年 4 月四人绕月飞行让人类重返地月深空；11 月，旅行者 1 号距地正式跨过 1 光日里程碑。",
    sortOrder: 13,
  },
  {
    id: "ev-2026",
    year: "2026",
    track: "ai",
    title: "原生多模态与自主智能体落地",
    description: "GPT-6、Gemini Agent、Claude 与新一代开源模型携手推动音视频理解与跨应用执行走向日常实用。",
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
    desc: "距地球约 6,500 光年。詹姆斯·韦伯空间望远镜用近红外相机（NIRCam）穿透厚重尘埃，拍清了柱体边缘正在引力坍缩成型的新生恒星与红色喷流，帮助天文学家精确测算恒星诞生速率。",
    credit: "影像来源：美国宇航局（NASA） / 欧空局（ESA） / 加空局（CSA） / 太空望远镜科学研究所（STScI）",
  },
  {
    src: "/assets/home/近地轨道与蓝色地平线.jpg",
    alt: "近地轨道空间站与蓝色地球地平线",
    tag: "载人航天 · 近地轨道",
    title: "近地轨道 · 400 公里上空的蓝色地平线",
    desc: "空间站以约 7.66 km/s 的速度绕地飞行，每 90 分钟一圈，航天员一昼夜会看到约 16 次日出日落。那道亮蓝色弧线，正是保护地球所有生命的稀薄大气层。",
    credit: "影像来源：美国宇航局地球观测站（NASA Earth Observatory） / 国际空间站（ISS）",
  },
  {
    src: "/assets/home/科学计算超算集群.jpg",
    alt: "高性能超算集群与人工智能算力中心",
    tag: "前沿算力 · AI 科学发现",
    title: "科学计算集群 · 从原始星图到智能推理",
    desc: "现代巡天望远镜每晚回传数 TB 甚至上百 TB 原始影像，单靠肉眼很难及时发现瞬变天体。大规模 GPU 超算与深度学习模型，让去噪、星系分类和引力波筛查快了上百倍。",
    credit: "影像来源：科学计算与深空数据中心",
  },
];

export const SPACE_HERO_DETAIL: LightboxEntry = {
  src: "/assets/home/韦伯空间望远镜.jpg",
  alt: "詹姆斯·韦伯空间望远镜",
  tag: "深空观测 · JWST",
  title: "詹姆斯·韦伯空间望远镜",
  desc: "配备直径 6.5 米的 18 片镀金铍金属六边形主镜，运行于距地球约 150 万公里的日地拉格朗日 L2 点。靠 5 层网球场大小的遮阳板降温，它能穿过尘埃直击宇宙最早一批星系与系外行星大气。",
  credit: "影像来源：美国宇航局（NASA） / 欧空局（ESA） / 加空局（CSA）",
};

export const NASA_FALLBACK_BY_TOPIC: Record<"webb" | "mars" | "earth" | "galaxy", NasaItem[]> = {
  webb: [
    {
      id: "nasa-fb-webb-1",
      src: "/assets/home/鹰星云创生之柱.jpg",
      title: "鹰星云 · 创生之柱",
      desc: "韦伯望远镜近红外视角下的 M16 鹰星云，距离地球约 6,500 光年，新生恒星正破云而出。",
      tag: "精选馆藏 · JWST",
      date: "2022-10-19",
      credit: "NASA / ESA / CSA / STScI",
    },
    {
      id: "nasa-fb-webb-2",
      src: "/assets/home/韦伯空间望远镜.jpg",
      title: "韦伯镀金主镜总装",
      desc: "18 片六边形镀金铍金属镜片在洁净室完成校准，薄金涂层专为反射红外光设计。",
      tag: "精选馆藏 · 航天器",
      date: "2021-12-25",
      credit: "NASA / JWST",
    },
    {
      id: "nasa-fb-webb-3",
      src: "/assets/images/欧几里得暗宇宙探测器.jpg",
      title: "欧几里得暗宇宙巡天",
      desc: "同驻日地 L2 点的深空望远镜，测绘十亿星系三维分布以揭示暗物质与暗能量。",
      tag: "精选馆藏 · 深空巡天",
      date: "2023-07-01",
      credit: "ESA",
    },
  ],
  mars: [
    {
      id: "nasa-fb-mars-1",
      src: "/assets/images/火星自动巡视器.jpg",
      title: "火星巡视器自主行进",
      desc: "借助立体视觉与 AutoNav 避障算法，火星车在古老河床地貌上自主规划行驶路径。",
      tag: "精选馆藏 · 火星探测",
      date: "2026-10-11",
      credit: "NASA / JPL-Caltech",
    },
    {
      id: "nasa-fb-mars-2",
      src: "/assets/lab/深空测控天线.jpg",
      title: "地火深空测控链路",
      desc: "火星近距单程通信仍需 4 分多钟，地面巨型天线阵列负责接收遥远回波与图像数据。",
      tag: "精选馆藏 · 深空测控",
      date: "2024-03-14",
      credit: "深空测控网络",
    },
    {
      id: "nasa-fb-mars-3",
      src: "/assets/lab/空间生命科学实验.jpg",
      title: "地外生存与植物实验",
      desc: "研究低重力与辐射环境下的植物培养与细胞代谢，为长期地外驻留累积经验。",
      tag: "精选馆藏 · 生命科学",
      date: "2024-08-05",
      credit: "空间生命科学中心",
    },
  ],
  earth: [
    {
      id: "nasa-fb-earth-1",
      src: "/assets/home/近地轨道与蓝色地平线.jpg",
      title: "近地轨道蓝色地平线",
      desc: "从约 400 公里轨道俯瞰地球稀薄大气弧线，每 90 分钟完成一圈昼夜交替。",
      tag: "精选馆藏 · 近地轨道",
      date: "2024-06-08",
      credit: "NASA Earth Observatory",
    },
    {
      id: "nasa-fb-earth-2",
      src: "/assets/home/中国天宫空间站全景.jpg",
      title: "中国天宫空间站全景",
      desc: "神舟飞船绕飞拍下的“T”字构型天宫空间站，背景是蔚蓝的地球云层与地平线。",
      tag: "精选馆藏 · 中国航天",
      date: "2023-10-26",
      credit: "CMSE",
    },
    {
      id: "nasa-fb-earth-3",
      src: "/assets/lab/微重力物理实验.jpg",
      title: "轨道舱内微重力物理",
      desc: "浮力对流消失后，液体和火焰呈现与地面截然不同的球形对称物理现象。",
      tag: "精选馆藏 · 空间实验",
      date: "2024-04-12",
      credit: "空间站科学实验档案",
    },
  ],
  galaxy: [
    {
      id: "nasa-fb-gal-1",
      src: "/assets/home/鹰星云创生之柱.jpg",
      title: "银河系内恒星摇篮",
      desc: "巨蛇座方向绵延数光年的分子云尘埃柱，是研究恒星诞生环境的经典地标。",
      tag: "精选馆藏 · 深空星云",
      date: "2022-10-19",
      credit: "NASA / ESA / CSA / STScI",
    },
    {
      id: "nasa-fb-gal-2",
      src: "/assets/images/欧几里得暗宇宙探测器.jpg",
      title: "绘制三维星系宇宙网",
      desc: "通过数以亿计星系的微弱引力透镜畸变，反推看不见的宇宙大尺度暗物质骨架。",
      tag: "精选馆藏 · 宇宙学",
      date: "2023-11-07",
      credit: "ESA",
    },
    {
      id: "nasa-fb-gal-3",
      src: "/assets/home/科学计算超算集群.jpg",
      title: "巡天海量星图计算",
      desc: "现代深空巡天依赖高性能超算与神经网络对海量星系影像完成自动分类与去噪。",
      tag: "精选馆藏 · 科学计算",
      date: "2025-02-18",
      credit: "科学计算与深空数据中心",
    },
  ],
};

export const NASA_FALLBACK_ITEMS: NasaItem[] = NASA_FALLBACK_BY_TOPIC.webb;

export const LAB_PLANETS = [
  { name: "地球", g: 9.8, note: "熟悉的 1 倍标准重力环境。" },
  { name: "月球", g: 1.62, note: "约为地球的六分之一，弹跳轻松跃升 6 倍。" },
  { name: "火星", g: 3.7, note: "约为地球的 0.38 倍，未来人类移居首要目标。" },
  { name: "水星", g: 3.7, note: "密度极大，体积虽小表面重力却接近火星。" },
  { name: "土星", g: 10.44, note: "虽为巨行星，但平均密度甚至小于液态水。" },
  { name: "木星", g: 24.79, note: "约为地球的 2.53 倍，太阳系引力最强行星。" },
];

export const COMMS_TARGETS = {
  moon: { name: "月球", dist: "384,400 km", oneWay: "1.28 秒", roundTrip: "2.56 秒", color: "#d2d2d7", dur: 1.4 },
  mars: { name: "火星（近距）", dist: "78,000,000 km", oneWay: "4 分 20 秒", roundTrip: "8 分 40 秒", color: "#e8a87c", dur: 2.0 },
  jupiter: { name: "木星", dist: "628,730,000 km", oneWay: "34 分 57 秒", roundTrip: "1 小时 10 分", color: "#e8c589", dur: 2.4 },
  pluto: { name: "冥王星", dist: "5,906,000,000 km", oneWay: "5 小时 28 分", roundTrip: "10 小时 56 分", color: "#9a9aa3", dur: 2.8 },
  voyager: { name: "旅行者 1 号", dist: "25,960,000,000 km", oneWay: "24 小时 03 分", roundTrip: "48 小时 06 分", color: "#f3d7a5", dur: 3.2 },
  proxima: { name: "比邻星", dist: "4.24 光年", oneWay: "4.24 年", roundTrip: "8.48 年", color: "#f87171", dur: 3.8 },
} as const;

export const FUSION_TOPICS: FusionTopic[] = [
  {
    id: "fusion-jwst",
    tag: "深空红外观测 × 光谱解码",
    isGold: false,
    title: "韦伯红外光谱的 AI 自动反演",
    desc: "从系外行星极微弱的星光变化里，快速读出二氧化碳、水蒸气与甲烷等大气分子指纹。",
    metrics: [
      { label: "驻留轨道", value: "日地 L2（150 万 km）" },
      { label: "主镜口径", value: "6.5 米（18 片镀金镜）" },
      { label: "代表目标", value: "WASP-39 b / K2-18 b" },
    ],
    article: [
      "当系外行星从宿主恒星前方掠过时，极少一部分星光会穿过行星大气层，留下一组微弱的红外吸收“条形码”。传统物理反演需要反复模拟成千上万组大气温度与化学组合，动辄耗时数天甚至数周。",
      "借助在模拟光谱库上训练好的神经网络与机器学习方法，天文学家能在极短时间内完成参数初筛与置信区间估算，让韦伯望远镜（JWST）对 WASP-39 b（首次在系外行星清晰检出二氧化碳与二氧化硫光化学特征）及 K2-18 b 等候选世界的解读效率大幅提升。",
      "不过，AI 并不替代物理模型本身：它更像是替研究人员筛掉绝大多数不可能解的“高速过滤器”，最终的大气成分结论仍需严格的辐射传输模型与重复观测验证。",
    ],
    sourceNote: "参考公开来源：NASA / ESA / STScI 韦伯望远镜系外行星光谱观测公报",
  },
  {
    id: "fusion-autonav",
    tag: "行星探测 × 机载自主导航",
    isGold: true,
    title: "火星车 AutoNav 边走边想避障",
    desc: "地火信号延迟动辄几十分钟，毅力号靠机载视觉系统自主绕开巨石与沙坑，刷新地外行驶纪录。",
    metrics: [
      { label: "累计行驶里程", value: "45.22 km（刷新纪录）" },
      { label: "AutoNav 自主占比", value: "超过 90%" },
      { label: "单火星日最长", value: "412 米" },
    ],
    article: [
      "地球与火星之间的单程通信延迟在 3 到 22 分钟之间，地面工程师根本不可能像遥控玩具车那样实时打方向盘。早期火星车（如勇气号与机遇号）往往只能走几米就停下来拍照思考，自主驾驶里程占比仅约 5%。",
      "NASA 毅力号搭载的升级版 AutoNav 系统配备了独立计算处理器，实现了“边行驶边构建三维地形危险图”，在接近全速行驶的同时识别砾石、陡坡与松软沙坑并动态改道，累计有超过 90% 的里程靠它自主完成。",
      "2026 年 10 月 11 日（第 2006 火星日），毅力号累计里程达到 45.22 公里，正式超越机遇号保持了多年的 45.16 公里纪录，而且只用了 5 年半左右时间——不到前辈的三分之一。",
    ],
    sourceNote: "参考公开来源：NASA / JPL-Caltech 2026 年 10 月任务里程碑公告",
  },
  {
    id: "fusion-fast",
    tag: "射电天文 × 信号筛选",
    isGold: false,
    title: "中国天眼 FAST 借 AI 捞出千余颗脉冲星",
    desc: "每天面对数百 TB 的射电观测数据，深度学习视觉模型替科学家从亿万噪声里打捞微弱星光。",
    metrics: [
      { label: "累计发现脉冲星", value: "超 1,300 颗" },
      { label: "日均原始数据", value: "数百 TB 级" },
      { label: "AI 初筛提速", value: "百倍级提升" },
    ],
    article: [
      "位于贵州的 500 米口径球面射电望远镜（FAST）是全球灵敏度最高的单口径射电望远镜。高灵敏度是一把双刃剑：它既能听到百亿光年外的微弱脉冲星，也会不可避免地录进海量电磁与射频干扰（RFI）。",
      "国家天文台联合科研与技术团队开发的 AI 视觉筛选模型与快速折叠算法，把射电候选信号转化为机器可高速判读的特征图谱，自动过滤掉绝大部分干扰，将人工复核的工作量压低了几个数量级，还成功挖掘出球状星团中的超长周期脉冲星等稀有样本。",
      "截至 2026 年 9 月 FAST 落成启用十周年之际，累计发现的脉冲星数量已超过 1,300 颗，远超同一时期国际上其他射电望远镜发现的总和。",
    ],
    sourceNote: "参考公开来源：中国科学院国家天文台公开统计数据（截至 2026 年 9 月）",
  },
  {
    id: "fusion-arm",
    tag: "载人航天 × 视觉力控协同",
    isGold: true,
    title: "空间站机械臂与在轨维护辅助",
    desc: "10.2 米大臂与 5 米小臂级联协同，凭借七自由度视觉与力矩感知辅助航天员出舱与载荷照料。",
    metrics: [
      { label: "天和核心舱大臂", value: "10.2 m / 载重 25 吨" },
      { label: "级联组合臂长", value: "约 15 米级" },
      { label: "运动自由度", value: "7 自由度闭环力控" },
    ],
    article: [
      "中国天宫空间站配置了一大一小两条智能机械臂：天和核心舱外的大臂展开长 10.2 米、最大承载能力达 25 吨，能够在舱体外壁像尺蠖一样“蠕动爬行”；问天实验舱外的小臂长约 5 米，操作更为灵巧精细。",
      "当两条机械臂在轨级联组合后，臂展可扩展到 15 米级，活动范围几乎覆盖整个空间站外表面。借助末端光学视觉相机与高精度关节力矩传感，机械臂能够完成舱段转位、航天员出舱定点托举以及舱外科学载荷自动安装。",
      "这类“视觉感知 + 精密力控”的空间机器人经验，也正在反哺地面的具身智能研究，让机器人能够在失重或复杂非结构化环境里更加稳妥地与人协作。",
    ],
    sourceNote: "参考公开来源：中国载人航天工程办公室（CMSE）空间站技术披露",
  },
];
