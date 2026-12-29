import { NextRequest, NextResponse } from "next/server";
import { NASA_FALLBACK_BY_TOPIC, type NasaItem } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

type NasaTopic = keyof typeof NASA_FALLBACK_BY_TOPIC;

const TOPIC_MAP: Record<
  NasaTopic,
  { query: string; tag: string; cnLabel: string; mission: string; location: string; scienceNote: string }
> = {
  webb: {
    query: "james webb nebula",
    tag: "NASA · JWST",
    cnLabel: "韦伯望远镜星云观测",
    mission: "James Webb Space Telescope · NIRCam / MIRI",
    location: "深空恒星形成区（银河系）",
    scienceNote:
      "韦伯望远镜驻留于日地拉格朗日 L2 点，利用近红外与中红外波段穿透厚重星际尘埃，追踪恒星诞生与分子云演化过程。完整科研细节可展开下方 NASA 英文原始图注核对。",
  },
  mars: {
    query: "perseverance mars surface",
    tag: "NASA · 火星探测",
    cnLabel: "毅力号火星地表影像",
    mission: "Perseverance Mars Rover · JPL",
    location: "火星杰泽罗陨石坑（Jezero Crater）",
    scienceNote:
      "该区域保留着远古湖泊与三角洲沉积地貌，是寻找火星古代微生物活动线索并采集岩芯样本的关键科学目标。完整勘测编号与参数见下方英文原始图注。",
  },
  earth: {
    query: "earth from space station",
    tag: "NASA · 近地轨道",
    cnLabel: "空间站俯瞰地球影像",
    mission: "International Space Station（ISS）",
    location: "近地轨道（高度约 400 km）",
    scienceNote:
      "国际空间站每 90 分钟绕地球一周，轨道摄影档案长期记录云系演进、极光带、地表生态与大气弧线变化，为地球科学提供连续对照样本。",
  },
  galaxy: {
    query: "hubble galaxy",
    tag: "NASA · 深空星系",
    cnLabel: "哈勃深空星系观测",
    mission: "Hubble Space Telescope（HST）",
    location: "河外星系深空场",
    scienceNote:
      "哈勃在地球大气层之上以极高角分辨率记录星系旋臂、恒星形成区与引力相互作用，为研究宇宙大尺度结构演进奠定了基础。",
  },
};

const NASA_TERM_CN: Array<[RegExp, string]> = [
  [/pillars of creation/i, "创生之柱（M16）"],
  [/cosmic cliffs/i, "宇宙峭壁"],
  [/carina nebula/i, "船底座星云"],
  [/tarantula nebula/i, "蜘蛛星云"],
  [/southern ring/i, "南环星云"],
  [/ring nebula/i, "环状星云"],
  [/orion nebula/i, "猎户座星云"],
  [/horsehead nebula/i, "马头星云"],
  [/crab nebula/i, "蟹状星云"],
  [/eagle nebula/i, "鹰星云"],
  [/stephan'?s quintet/i, "斯蒂芬五重星系"],
  [/andromeda/i, "仙女座星系"],
  [/whirlpool galaxy/i, "涡状星系"],
  [/sombrero galaxy/i, "草帽星系"],
  [/perseverance/i, "毅力号火星车"],
  [/jezero crater/i, "杰泽罗陨石坑"],
  [/ingenuity/i, "机智号火星直升机"],
  [/curiosity/i, "好奇号火星车"],
  [/aurora/i, "极光现象"],
  [/hurricane|typhoon|cyclone/i, "台风 / 气旋漩涡"],
  [/sunrise|sunset/i, "轨道日出日落"],
  [/milky way/i, "银河系"],
  [/webb|jwst/i, "韦伯望远镜"],
  [/hubble/i, "哈勃望远镜"],
  [/international space station|\biss\b/i, "国际空间站"],
];

function localizeNasaMeta(rawTitle: string, rawDesc: string, topic: NasaTopic, date: string) {
  const combined = `${rawTitle} ${rawDesc}`;
  const matched: string[] = [];
  for (const [re, label] of NASA_TERM_CN) {
    if (re.test(combined) && !matched.includes(label)) {
      matched.push(label);
    }
    if (matched.length >= 2) break;
  }

  const conf = TOPIC_MAP[topic];
  const cnTitle =
    matched.length >= 2
      ? `${matched[0]} · ${matched[1]}`
      : matched.length === 1
        ? `${matched[0]} · ${conf.cnLabel}`
        : `${conf.cnLabel}${date ? `（${date.slice(0, 7)}）` : ""}`;

  const descParts: string[] = [
    `这幅由 NASA 开放影像库归档的实拍影像${date ? `（归档日期 ${date}）` : ""}呈现了`,
    matched.length > 0 ? `${matched.join("、")}的观测画面。` : `${conf.cnLabel}目标。`,
  ];
  if (/infrared|nircam|miri/i.test(combined)) {
    descParts.push("画面基于红外波段合成，突出呈现了星际尘埃边界与深处天体的发光结构。");
  } else if (/panorama|mosaic/i.test(combined)) {
    descParts.push("成片由多幅高分辨率观测帧拼接合成，完整展现大范围地貌或星云细节。");
  } else if (/mars|rover|crater|sol/i.test(combined)) {
    descParts.push("镜头直击火星表面岩层纹理、风成沙丘与探测车勘测路径。");
  } else if (/earth|horizon|limb|atmosphere/i.test(combined)) {
    descParts.push("视角沿近地轨道掠过地球大气弧线，清晰呈现云系、海洋与昼夜明暗交界。");
  }

  return {
    cnTitle,
    cnDesc: descParts.join(""),
    scienceNote: conf.scienceNote,
    mission: conf.mission,
    location: matched.length > 0 ? matched[0] : conf.location,
  };
}

const nasaCache = new Map<string, { items: NasaItem[]; cachedAt: number }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

export async function GET(req: NextRequest) {
  const topicParam = req.nextUrl.searchParams.get("topic") || "webb";
  const pageParam = Number(req.nextUrl.searchParams.get("page") || "0");
  const topic: NasaTopic = (topicParam in TOPIC_MAP ? topicParam : "webb") as NasaTopic;
  const offset = Number.isFinite(pageParam) ? Math.max(0, Math.floor(pageParam) * 3) : 0;
  const conf = TOPIC_MAP[topic];

  const cached = nasaCache.get(topic);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS && cached.items.length > 0) {
    const picked = pickSlice(cached.items, offset);
    return NextResponse.json({
      items: picked,
      source: "cache",
      topic,
      updatedAt: new Date(cached.cachedAt).toISOString(),
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5500);

  try {
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(conf.query)}&media_type=image&page_size=24`;
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = (await res.json()) as {
      collection?: {
        items?: Array<{
          data?: Array<{
            nasa_id?: string;
            title?: string;
            description?: string;
            date_created?: string;
            center?: string;
          }>;
          links?: Array<{ href?: string }>;
        }>;
      };
    };

    const raw = json.collection?.items || [];
    const parsed: NasaItem[] = raw
      .filter((x) => x.data?.[0] && x.links?.[0]?.href)
      .map((x, idx) => {
        const meta = x.data![0];
        const rawEnTitle = (meta.title || "NASA Space Observation").trim();
        const rawEnDesc = (meta.description || "Archived observation from NASA Open Image Library.")
          .replace(/<[^>]+>/g, "")
          .trim();
        const date = (meta.date_created || "").slice(0, 10);
        const localized = localizeNasaMeta(rawEnTitle, rawEnDesc, topic, date);

        return {
          id: `nasa-${meta.nasa_id || `${topic}-${idx}`}`,
          src: x.links![0].href!,
          title: localized.cnTitle,
          desc: localized.cnDesc,
          scienceNote: localized.scienceNote,
          mission: localized.mission,
          location: localized.location,
          rawEnTitle,
          rawEnDesc,
          tag: conf.tag,
          date,
          credit: `NASA Images API${meta.center ? `, ${meta.center}` : ""}`,
        };
      });

    if (parsed.length === 0) throw new Error("empty");
    nasaCache.set(topic, { items: parsed, cachedAt: Date.now() });

    return NextResponse.json({
      items: pickSlice(parsed, offset),
      source: "live",
      topic,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    clearTimeout(timeoutId);
    return NextResponse.json({
      items: NASA_FALLBACK_BY_TOPIC[topic],
      source: "fallback",
      topic,
      updatedAt: new Date().toISOString(),
    });
  }
}

function pickSlice(list: NasaItem[], offset: number): NasaItem[] {
  const result: NasaItem[] = [];
  const start = offset % list.length;
  for (let i = 0; i < Math.min(3, list.length); i++) {
    result.push(list[(start + i) % list.length]);
  }
  return result;
}
