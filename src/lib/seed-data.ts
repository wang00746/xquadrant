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
  scienceNote?: string;
  mission?: string;
  location?: string;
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
  fallbackSrc?: string;
  alt?: string;
  tag: string;
  title: string;
  shortCaption?: string;
  desc: string;
  scienceNote?: string;
  mission?: string;
  location?: string;
  date?: string;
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

export const SCIENCE_ARCHIVE_META: Record<
  string,
  { mission: string; location: string; date: string; scienceNote: string }
> = {
  "lab-tiangong": {
    mission: "中国天宫空间站 · 神舟绕飞相机",
    location: "近地轨道（约 390–400 km）",
    date: "2023-10",
    scienceNote:
      "“T”字基本构型由天和核心舱及问天、梦天两个实验舱组成，运行倾角约 41.5°，每 90 分钟绕地球一周，长期为微重力物理、空间材料与生命科学提供在轨实验环境。",
  },
  "lab-mars-rover": {
    mission: "Mars Perseverance Rover · Mastcam-Z",
    location: "火星杰泽罗陨石坑（Jezero Crater）",
    date: "2026-10",
    scienceNote:
      "地火单程通信延迟在 3 至 22 分钟之间，巡视器依靠升级版 AutoNav 系统在行进中实时生成三维危险图并绕开砾石与沙坑，已自主完成超过 90% 的行驶里程。",
  },
  "lab-microgravity": {
    mission: "空间站微重力燃烧实验柜",
    location: "近地轨道微重力环境",
    date: "2024",
    scienceNote:
      "在持续失重条件下，浮力对流几乎消失，火焰不再拉长成水滴形，而收缩为由分子扩散主导的蓝色球面；液体也主要由表面张力塑形，便于精准测量基础物理参数。",
  },
  "lab-antenna": {
    mission: "深空测控网 · 大口径抛物面天线",
    location: "地面深空站 ↔ 地月 / 行星际空间",
    date: "2024",
    scienceNote:
      "地月通信单程光时约 1.28 秒，而火星近距达 4 分 20 秒、旅行者 1 号已突破 24 小时。超低噪声接收机与大口径反射面共同保障微弱回波信号的稳定解码。",
  },
  "lab-wafer": {
    mission: "极紫外光刻（EUV）单晶硅晶圆",
    location: "纳米级半导体制造",
    date: "2025",
    scienceNote:
      "13.5 纳米波长的极紫外光可在单晶硅片上蚀刻出数百亿枚晶体管，为现代人工智能训练集群与深空巡天超算提供底层算力支撑。",
  },
  "lab-quantum": {
    mission: "超导量子处理器 · 多级稀释制冷机",
    location: "极低温实验环境（约 10–15 mK）",
    date: "2025",
    scienceNote:
      "超导量子比特极易受热噪声干扰，须置于比宇宙微波背景辐射（2.7 K）更冷约 200 倍的稀释制冷机内，以延长相干时间并验证分子模拟等特定算力优势。",
  },
  "lab-euclid": {
    mission: "ESA Euclid 暗宇宙空间望远镜",
    location: "日地拉格朗日 L2 点（距地约 150 万 km）",
    date: "2023-07",
    scienceNote:
      "Euclid 计划观测超过十亿个星系的三维位置与微弱引力透镜形变，用于反推看不见的暗物质分布，并检验暗能量随宇宙演化的变化规律。",
  },
  "lab-bio": {
    mission: "空间站生命生态实验柜",
    location: "近地轨道微重力与辐射环境",
    date: "2024",
    scienceNote:
      "在轨培育拟南芥、水稻等模式植物并持续监测细胞代谢，可帮助研究者评估脱离地球重力与磁场保护后生命的适应机制，为长期深空驻留积累保障数据。",
  },
  "lab-arm": {
    mission: "视觉语言动作模型（VLA）× 六维力控",
    location: "具身智能实验室",
    date: "2026",
    scienceNote:
      "结合视觉感知、语言指令理解与关节力矩闭环反馈，智能机械臂不再局限于预设示教轨迹，而能在非结构化环境中自主调整抓取姿态与接触力度。",
  },
};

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
      "这幅由神舟飞船在轨绕飞拍摄的画面展示了中国天宫空间站的完整“T”字构型，太阳翼伸展在深黑太空背景中，下方是地球微亮的蓝色大气层弧线与云系。",
    credit: "CMSE（中国载人航天工程网）",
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
      "画面记录了火星巡视器在遍布碎石与浅色沉积岩的古老地表行驶与作业的状态，桅杆顶部的立体导航相机与激光光谱仪正朝向目标岩石区域。",
    credit: "NASA, JPL-Caltech",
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
      "画面呈现了轨道实验舱微重力环境下的流体与燃烧状态：没有了地面上向上的火舌与重力下坠，液滴在表面张力作用下聚拢成规则球体，火焰呈现出均匀的蓝色球壳。",
    credit: "空间站科学实验档案",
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
      "巨大的抛物面射电天线将反射面精准对准深空目标方向，负责接收来自地月空间乃至太阳系边缘探测器传回的遥测与科学影像数据。",
    credit: "深空测控网络",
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
      "高纯度单晶硅晶圆表面排列着致密且高度规则的芯片阵列，在光线反射下呈现出微米至纳米级光刻结构特有的干涉色泽。",
    credit: "前沿半导体影像库",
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
      "多层镀金盘体与精密同轴线缆自上而下逐级降温，将最底部的超导量子芯片隔绝于外界电磁干扰与热辐射之外。",
    credit: "量子计算实验室",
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
      "画面展示了欧几里得空间望远镜在深空背景中的飞行姿态，其遮阳盾背向太阳以保护光学与近红外巡天载荷免受热畸变影响。",
    credit: "ESA（欧空局）",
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
      "在封闭且精准控温控湿的轨道培养单元内，科研人员利用人工光谱维持植物生长，并持续记录根茎伸展方向与细胞变化。",
    credit: "空间生命科学中心",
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
      "多关节机械臂与灵巧末端执行器配合视觉传感器实时感知周围物体位置，能够依据自然语言任务指令完成精细抓取与装配操作。",
    credit: "具身智能实验室",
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
    tag: "JWST · 近红外影像",
    title: "鹰星云 · 创生之柱（M16）",
    shortCaption: "近红外镜头穿透尘埃柱，显现正在成型的新生恒星。",
    desc: "这幅由詹姆斯·韦伯空间望远镜近红外相机（NIRCam）拍摄的影像，将巨蛇座鹰星云（M16）中心的三座星际气体与尘埃柱拉近眼前。半透明的柱体边缘散落着明亮的红色斑点，这些正是质量不断积聚、即将点亮的新生恒星。",
    scienceNote:
      "创生之柱距地球约 6,500 光年。相比哈勃的可见光视角，近红外波段能穿透厚重尘埃，让天文学家更准确地统计恒星诞生数量、评估喷流对分子云的侵蚀速度，从而还原恒星形成区域的演化周期。",
    mission: "James Webb Space Telescope · NIRCam",
    location: "巨蛇座 M16 · 距地约 6,500 光年",
    date: "2022-10-19",
    credit: "NASA, ESA, CSA, STScI",
  },
  {
    src: "/assets/home/近地轨道与蓝色地平线.jpg",
    alt: "近地轨道空间站与蓝色地球地平线",
    tag: "ISS · 近地轨道",
    title: "近地轨道 · 蓝色大气层弧线",
    shortCaption: "距地表 400 公里的轨道视角，每 90 分钟经历一次昼夜交替。",
    desc: "从国际空间站舷窗向外望去，地球表面覆盖着细腻的白色云带与深蓝海洋，一条明亮的淡蓝色弧线紧贴星球边缘向外逐渐消融进纯黑太空——那就是包裹着地球生命的稀薄大气层。",
    scienceNote:
      "空间站运行在约 400 公里高的近地轨道，以约 7.66 km/s（接近第一宇宙速度）的速度高速绕飞，每 90 分钟完成一圈公转。航天员每天可观测约 16 次日出日落，持续记录气溶胶、热带气旋与极光等地球环境变化。",
    mission: "International Space Station（ISS）",
    location: "近地轨道 · 高度约 400 km",
    date: "2024-06-08",
    credit: "NASA Earth Observatory, ISS",
  },
  {
    src: "/assets/home/科学计算超算集群.jpg",
    alt: "高性能超算集群与人工智能算力中心",
    tag: "科学计算 · GPU 集群",
    title: "深空巡天背后的算力集群",
    shortCaption: "当望远镜每晚回传海量原始影像，AI 正替科学家筛选瞬变信号。",
    desc: "整齐排列的高密度服务器机柜与高速光纤互联网络构成了现代科学计算的底层引擎，将来自地面射电阵列与空间望远镜的原始观测流转化为可检索、可验证的数字档案。",
    scienceNote:
      "以中国天眼 FAST 和新一代深空巡天项目为例，单日原始数据可达数十至数百 TB 级。依托 GPU 并行计算与深度学习筛选模型，科研团队可将脉冲星初筛与射频干扰剔除效率提升上百倍。",
    mission: "科学超算与智能分析平台",
    location: "地面数据中心 · 并行计算集群",
    date: "2025",
    credit: "科学计算与深空数据中心",
  },
];

export const SPACE_HERO_DETAIL: LightboxEntry = {
  src: "/assets/home/韦伯空间望远镜.jpg",
  alt: "詹姆斯·韦伯空间望远镜",
  tag: "JWST · 空间望远镜",
  title: "詹姆斯·韦伯空间望远镜",
  shortCaption: "18 片镀金六边形主镜在日地 L2 点捕捉宇宙深处的微弱红光。",
  desc: "画面展现了詹姆斯·韦伯空间望远镜标志性的主镜结构：18 片由轻质铍金属打磨并镀有极薄金层（约 100 纳米）的六边形子镜严丝合缝拼接成直径 6.5 米的聚光镜面，上方是三脚支架托起的次镜。",
  scienceNote:
    "黄金在红外波段的反射率极高。韦伯驻留于距地球约 150 万公里的日地拉格朗日 L2 点，依靠 5 层网球场大小的遮阳板把观测仪器降至极低温，得以穿透尘埃观测宇宙大爆炸后最早一批星系与系外行星大气光谱。",
  mission: "James Webb Space Telescope（JWST）",
  location: "日地拉格朗日 L2 点 · 距地 150 万 km",
  date: "2021-12-25",
  credit: "NASA, ESA, CSA",
};

export const SPACE_SECONDARY_DETAILS: LightboxEntry[] = [
  {
    src: "/assets/home/韦伯主镜展开延时.gif",
    alt: "韦伯主镜展开延时",
    tag: "JWST · 工程实拍",
    title: "韦伯主镜侧翼展开测试",
    shortCaption: "发射前在地面洁净室内完成的关键折叠展开与对准验证。",
    desc: "这段连续延时记录了韦伯主镜两侧翼板在地面无尘洁净室内缓缓展开并锁定的过程。由于主镜直径高达 6.5 米，远超运载火箭整流罩宽度，它必须像折纸一样折叠升空后再在轨展开。",
    scienceNote:
      "每片子镜背面都装有 7 个高精度微电机（致动器），可在太空中以纳米级精度独立微调曲率与倾角，使 18 面镜片协同工作如同一面完美抛物面镜。",
    mission: "JWST 地面总装测试 · GSFC",
    location: "美国马里兰州戈达德航天中心",
    date: "2020",
    credit: "NASA / Goddard Space Flight Center",
  },
  {
    src: "/assets/home/动态自转地球.svg",
    alt: "SVG 动态自转地球与环绕卫星",
    tag: "轨道示意图 · SVG 矢量",
    title: "地球自转与近地卫星轨道",
    shortCaption: "直观呈现地球自转与近地航天器绕飞的相对几何关系。",
    desc: "这是一幅实时缩放无锯齿的矢量轨道示意图，展示了地球与沿倾斜轨道持续运行的近地卫星之间的位置关系，可用于理解空间站、气象卫星与导航星座的覆盖原理。",
    scienceNote:
      "地球平均半径约 6,371 km，恒星日自转周期约 23 小时 56 分 4 秒。航天器在约 400 km 近地轨道维持稳定圆周绕飞所需的线速度约为 7.66–7.9 km/s。",
    mission: "未知象限交互矢量图示",
    location: "地球平均半径 6,371 km",
    date: "2026",
    credit: "未知象限（xquadrant）",
  },
];

export const NASA_FALLBACK_BY_TOPIC: Record<"webb" | "mars" | "earth" | "galaxy", NasaItem[]> = {
  webb: [
    {
      id: "nasa-fb-webb-1",
      src: "/assets/home/鹰星云创生之柱.jpg",
      title: "鹰星云 · 创生之柱（M16）",
      desc: "近红外相机穿透星际气体与尘埃柱，清晰展现柱体边缘正在引力坍缩成型的新生恒星与红色喷流。",
      scienceNote: "目标距地球约 6,500 光年，属于巨蛇座活跃恒星形成区。",
      mission: "James Webb Space Telescope · NIRCam",
      location: "巨蛇座 M16 · 约 6,500 光年",
      tag: "精选馆藏 · JWST",
      date: "2022-10-19",
      credit: "NASA, ESA, CSA, STScI",
    },
    {
      id: "nasa-fb-webb-2",
      src: "/assets/images/欧几里得暗宇宙探测器.jpg",
      title: "欧几里得暗宇宙巡天",
      desc: "与韦伯同样驻留日地拉格朗日 L2 点的深空空间望远镜，通过宽视场红外与可见光载荷绘制星系分布。",
      scienceNote: "计划观测超过十亿个星系的三维形态，揭示暗物质与暗能量演进。",
      mission: "ESA Euclid Space Telescope",
      location: "日地 L2 点 · 距地 150 万 km",
      tag: "精选馆藏 · 深空巡天",
      date: "2023-07-01",
      credit: "ESA",
    },
    {
      id: "nasa-fb-webb-3",
      src: "/assets/home/近地轨道与蓝色地平线.jpg",
      title: "蓝色地平线与地球大气",
      desc: "从约 400 公里近地轨道俯瞰地球稀薄大气弧线，展现人类观测太阳系与深空的出发点。",
      scienceNote: "空间站每 90 分钟完成一圈绕飞，持续提供地球气候与空间环境参考数据。",
      mission: "International Space Station（ISS）",
      location: "近地轨道 · 约 400 km",
      tag: "精选馆藏 · 近地轨道",
      date: "2024-06-08",
      credit: "NASA Earth Observatory, ISS",
    },
  ],
  mars: [
    {
      id: "nasa-fb-mars-1",
      src: "/assets/images/火星自动巡视器.jpg",
      title: "火星巡视器自主行进",
      desc: "巡视器在布满砾石的古老河床地貌上行驶，立体导航相机正实时扫描前方地形障碍。",
      scienceNote: "截至 2026 年 10 月，毅力号累计行驶 45.22 km 刷新纪录，超 90% 由 AutoNav 自主完成。",
      mission: "Mars Perseverance Rover · AutoNav",
      location: "火星杰泽罗陨石坑",
      tag: "精选馆藏 · 火星探测",
      date: "2026-10-11",
      credit: "NASA, JPL-Caltech",
    },
    {
      id: "nasa-fb-mars-2",
      src: "/assets/lab/深空测控天线.jpg",
      title: "地火深空测控链路",
      desc: "巨型抛物面天线群朝向火星方向，承担微弱无线电指令上行与高清影像下行中继任务。",
      scienceNote: "火星近距单程光时仍需 4 分 20 秒，因此巡视器必须具备机载自主决策能力。",
      mission: "Deep Space Network（DSN）",
      location: "地球 ↔ 火星测控链路",
      tag: "精选馆藏 · 深空测控",
      date: "2024-03-14",
      credit: "深空测控网络",
    },
    {
      id: "nasa-fb-mars-3",
      src: "/assets/lab/空间生命科学实验.jpg",
      title: "地外生存与植物实验",
      desc: "轨道培养舱内借助人工光谱开展植物培育观测，研究失重与辐射环境下的生长变化。",
      scienceNote: "为未来长期月球基地与载人火星探索的受控生态生保系统积累关键经验。",
      mission: "空间生命科学实验柜",
      location: "近地轨道实验舱",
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
      desc: "从约 400 公里轨道俯瞰地球稀薄大气弧线，白昼云带与深邃太空在此交界。",
      scienceNote: "空间站以约 7.66 km/s 速度绕地飞行，每天经历约 16 次日出日落。",
      mission: "International Space Station（ISS）",
      location: "近地轨道 · 约 400 km",
      tag: "精选馆藏 · 近地轨道",
      date: "2024-06-08",
      credit: "NASA Earth Observatory, ISS",
    },
    {
      id: "nasa-fb-earth-2",
      src: "/assets/home/中国天宫空间站全景.jpg",
      title: "中国天宫空间站全景",
      desc: "神舟飞船绕飞拍下的“T”字构型天宫空间站，背景是蔚蓝的地球云层与地平线。",
      scienceNote: "天和核心舱与问天、梦天实验舱长期支撑微重力物理与生命科学实验。",
      mission: "中国天宫空间站 · 神舟绕飞相机",
      location: "近地轨道 · 约 390–400 km",
      tag: "精选馆藏 · 中国航天",
      date: "2023-10-26",
      credit: "CMSE",
    },
    {
      id: "nasa-fb-earth-3",
      src: "/assets/lab/微重力物理实验.jpg",
      title: "轨道舱内微重力物理",
      desc: "失重环境下浮力对流消失，火焰与液滴不再受重力拉伸而呈现球形对称。",
      scienceNote: "帮助科学家剔除地面重力干扰，精确研究流体表面张力与燃烧机理。",
      mission: "空间站微重力实验柜",
      location: "近地轨道微重力环境",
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
      scienceNote: "近红外成像可穿透尘埃揭示内部新形成的年轻恒星与喷流结构。",
      mission: "James Webb Space Telescope · NIRCam",
      location: "银河系 · 巨蛇座 M16",
      tag: "精选馆藏 · 深空星云",
      date: "2022-10-19",
      credit: "NASA, ESA, CSA, STScI",
    },
    {
      id: "nasa-fb-gal-2",
      src: "/assets/images/欧几里得暗宇宙探测器.jpg",
      title: "绘制三维星系宇宙网",
      desc: "空间望远镜在日地 L2 点开展宽视场巡天，记录数以亿计星系的空间分布与引力畸变。",
      scienceNote: "用于反推宇宙大尺度暗物质骨架与暗能量加速膨胀规律。",
      mission: "ESA Euclid Space Telescope",
      location: "日地 L2 点 · 河外深空场",
      tag: "精选馆藏 · 宇宙学",
      date: "2023-11-07",
      credit: "ESA",
    },
    {
      id: "nasa-fb-gal-3",
      src: "/assets/home/科学计算超算集群.jpg",
      title: "巡天海量星图计算",
      desc: "高密度 GPU 超算集群负责对望远镜回传的 TB 级原始星图完成自动去噪、配准与分类。",
      scienceNote: "深度学习已显著提升瞬变天体、星系形态与快速射电暴的筛查速度。",
      mission: "科学超算与智能分析平台",
      location: "地面数据中心",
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
