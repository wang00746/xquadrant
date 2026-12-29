import { NextRequest, NextResponse } from "next/server";
import { NASA_FALLBACK_BY_TOPIC, type NasaItem } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

type NasaTopic = keyof typeof NASA_FALLBACK_BY_TOPIC;

const TOPIC_MAP: Record<NasaTopic, { query: string; tag: string; cnLabel: string }> = {
  webb: { query: "james webb nebula", tag: "NASA · JWST", cnLabel: "韦伯望远镜星云观测" },
  mars: { query: "perseverance mars surface", tag: "NASA · 火星探测", cnLabel: "毅力号火星地表影像" },
  earth: { query: "earth from space station", tag: "NASA · 近地轨道", cnLabel: "空间站俯瞰地球影像" },
  galaxy: { query: "hubble galaxy", tag: "NASA · 深空星系", cnLabel: "哈勃深空星系观测" },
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

  const descParts: string[] = [`NASA 开放影像库实拍归档${date ? `（摄于 ${date}）` : ""}。`];
  if (matched.length > 0) {
    descParts.push(`画面涉及 ${matched.join("、")}。`);
  }
  if (/infrared|nircam|miri/i.test(combined)) {
    descParts.push("采用红外波段成像，可穿透厚重星际尘埃显现恒星与星系细节。");
  } else if (/panorama|mosaic/i.test(combined)) {
    descParts.push("由多幅高分辨率照片拼接合成全景视野。");
  } else if (/mars|rover|crater|sol/i.test(combined)) {
    descParts.push("记录火星表面地貌、岩石纹理与探测车勘测轨迹。");
  } else if (/earth|horizon|limb|atmosphere/i.test(combined)) {
    descParts.push("从近地轨道视角记录地球云系、海洋与大气弧线。");
  } else {
    descParts.push("点击大图可折叠展开查看 NASA 英文原始档案说明。");
  }

  return { cnTitle, cnDesc: descParts.join("") };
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
        const { cnTitle, cnDesc } = localizeNasaMeta(rawEnTitle, rawEnDesc, topic, date);

        return {
          id: `nasa-${meta.nasa_id || `${topic}-${idx}`}`,
          src: x.links![0].href!,
          title: cnTitle,
          desc: cnDesc,
          rawEnTitle,
          rawEnDesc,
          tag: conf.tag,
          date,
          credit: `影像来源：NASA Images API${meta.center ? ` / ${meta.center}` : ""}`,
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
