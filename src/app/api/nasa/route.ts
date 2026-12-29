import { NextRequest, NextResponse } from "next/server";
import { NASA_FALLBACK_ITEMS, type NasaItem } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

const TOPIC_MAP: Record<string, { query: string; tag: string }> = {
  webb: { query: "james webb nebula", tag: "NASA · JWST" },
  mars: { query: "perseverance mars surface", tag: "NASA · 火星探测" },
  earth: { query: "earth from space station", tag: "NASA · 近地轨道" },
  galaxy: { query: "hubble galaxy", tag: "NASA · 深空星系" },
};

const nasaCache = new Map<string, { items: NasaItem[]; cachedAt: number }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

export async function GET(req: NextRequest) {
  const topicParam = req.nextUrl.searchParams.get("topic") || "webb";
  const pageParam = Number(req.nextUrl.searchParams.get("page") || "0");
  const topic = TOPIC_MAP[topicParam] ? topicParam : "webb";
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
        return {
          id: `nasa-${meta.nasa_id || `${topic}-${idx}`}`,
          src: x.links![0].href!,
          title: meta.title || "NASA 深空观测影像",
          desc: (meta.description || "来自 NASA 开放影像库的公开天文观测记录。").replace(/<[^>]+>/g, ""),
          tag: conf.tag,
          date: (meta.date_created || "").slice(0, 10),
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
      items: NASA_FALLBACK_ITEMS,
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
