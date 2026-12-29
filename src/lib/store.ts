import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  INITIAL_AI_MODELS,
  INITIAL_CHRONICLE_EVENTS,
  INITIAL_COMMENTS,
  INITIAL_SCIENCE_ITEMS,
  type AIModel,
  type ChronicleEvent,
  type CommentChannel,
  type CommentItem,
  type FavoriteItem,
  type LikeTargetType,
  type ScienceItem,
} from "./seed-data";
import { getSupabaseServerClient, isSupabaseConfigured } from "./supabase";

interface LocalDbShape {
  aiModels: AIModel[];
  scienceItems: ScienceItem[];
  chronicleEvents: ChronicleEvent[];
  favorites: Record<string, FavoriteItem[]>;
  likes: Record<string, string[]>; // key: ownerId, values: `${type}:${id}`
  comments: CommentItem[];
  nasaLikeCounts: Record<string, number>;
}

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "quadrant-db.json");

let activeMode: "supabase" | "local" = "local";
let lastSupabaseFailAt = 0;
let memoryDb: LocalDbShape | null = null;
const SUPABASE_RETRY_MS = 30_000;

function cloneInitialDb(): LocalDbShape {
  return {
    aiModels: structuredClone(INITIAL_AI_MODELS),
    scienceItems: structuredClone(INITIAL_SCIENCE_ITEMS),
    chronicleEvents: structuredClone(INITIAL_CHRONICLE_EVENTS),
    favorites: {},
    likes: {},
    comments: structuredClone(INITIAL_COMMENTS),
    nasaLikeCounts: {},
  };
}

function readLocalDb(): LocalDbShape {
  try {
    if (typeof fs.existsSync === "function" && fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf-8");
      const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
      const loaded: LocalDbShape = {
        aiModels: Array.isArray(parsed.aiModels) ? parsed.aiModels : structuredClone(INITIAL_AI_MODELS),
        scienceItems: Array.isArray(parsed.scienceItems) ? parsed.scienceItems : structuredClone(INITIAL_SCIENCE_ITEMS),
        chronicleEvents: Array.isArray(parsed.chronicleEvents)
          ? parsed.chronicleEvents
          : structuredClone(INITIAL_CHRONICLE_EVENTS),
        favorites: parsed.favorites && typeof parsed.favorites === "object" ? parsed.favorites : {},
        likes: parsed.likes && typeof parsed.likes === "object" ? parsed.likes : {},
        comments: Array.isArray(parsed.comments) ? parsed.comments : structuredClone(INITIAL_COMMENTS),
        nasaLikeCounts: parsed.nasaLikeCounts && typeof parsed.nasaLikeCounts === "object" ? parsed.nasaLikeCounts : {},
      };
      memoryDb = loaded;
      return loaded;
    }
  } catch {
    // Cloudflare Workers 等边缘运行时无本地文件系统，回落至内存缓存实例
  }

  if (!memoryDb) {
    memoryDb = cloneInitialDb();
    writeLocalDb(memoryDb);
  }
  return memoryDb;
}

function writeLocalDb(data: LocalDbShape): void {
  memoryDb = data;
  try {
    if (typeof fs.mkdirSync !== "function" || typeof fs.writeFileSync !== "function") return;
    fs.mkdirSync(DB_DIR, { recursive: true });
    const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tmp, DB_FILE);
  } catch {
    // Cloudflare Workers 只读文件系统下静默跳过，保留 memoryDb 运行状态
  }
}

function canTrySupabase(): boolean {
  if (!isSupabaseConfigured()) return false;
  if (lastSupabaseFailAt > 0 && Date.now() - lastSupabaseFailAt < SUPABASE_RETRY_MS) {
    return false;
  }
  return true;
}

function markSupabaseFailure(): void {
  lastSupabaseFailAt = Date.now();
  activeMode = "local";
}

function markSupabaseHealthy(): void {
  lastSupabaseFailAt = 0;
  activeMode = "supabase";
}

function mapDbModelRow(row: Record<string, unknown>): AIModel {
  const id = String(row.id);
  const fallback = INITIAL_AI_MODELS.find((m) => m.id === id);
  const capsRaw = Array.isArray(row.capabilities) ? row.capabilities.map(String) : [];
  return {
    id,
    name: String(row.name),
    vendor: String(row.vendor),
    eco: String(row.eco || fallback?.eco || "闭源 API"),
    category: (row.category as AIModel["category"]) || "general",
    themeKey: String(row.theme_key || "deepseek"),
    icon: String(row.icon || "/assets/home/DeepSeek图标.svg"),
    iconClass: String(row.icon_class || ""),
    url: String(row.url || fallback?.url || "#"),
    flagshipSeries: String(row.flagship_series || fallback?.flagshipSeries || "—"),
    contextWindow: String(row.context_window || fallback?.contextWindow || "以官方为准"),
    modalities: String(row.modalities || fallback?.modalities || "文本"),
    capabilities: capsRaw.length > 0 ? capsRaw : fallback?.capabilities || [],
    description: String(row.description || ""),
    strength: String(row.strength || ""),
    tip: String(row.tip || ""),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    sortOrder: Number(row.sort_order ?? 100),
    likesCount: Number(row.likes_count ?? 0),
  };
}

function mapDbScienceRow(row: Record<string, unknown>): ScienceItem {
  return {
    id: String(row.id),
    title: String(row.title),
    tag: String(row.tag || ""),
    category: (row.category as ScienceItem["category"]) || "space",
    src: String(row.src || "/assets/home/韦伯空间望远镜.jpg"),
    width: Number(row.width ?? 1280),
    height: Number(row.height ?? 720),
    summary: String(row.summary || ""),
    detailDesc: String(row.detail_desc || ""),
    credit: String(row.credit || "未知象限科普影像库"),
    sortOrder: Number(row.sort_order ?? 100),
    likesCount: Number(row.likes_count ?? 0),
  };
}

function mapDbChronicleRow(row: Record<string, unknown>): ChronicleEvent {
  return {
    id: String(row.id),
    year: String(row.year),
    track: (row.track as ChronicleEvent["track"]) || "space",
    title: String(row.title),
    description: String(row.description || ""),
    sortOrder: Number(row.sort_order ?? 100),
  };
}

export async function getStorageStatus() {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("ai_models").select("id").limit(1);
      if (!error) {
        markSupabaseHealthy();
      } else {
        markSupabaseFailure();
      }
    }
  }
  return {
    mode: activeMode,
    supabaseConfigured: isSupabaseConfigured(),
    aiProxyConfigured: Boolean(process.env.AI_API_KEY),
  };
}

export async function listAiModels(): Promise<AIModel[]> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { data, error } = await sb.from("ai_models").select("*").order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        markSupabaseHealthy();
        return data.map((r) => mapDbModelRow(r as Record<string, unknown>));
      }
      if (error) markSupabaseFailure();
    }
  }
  return readLocalDb().aiModels.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function listScienceItems(): Promise<ScienceItem[]> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { data, error } = await sb.from("science_items").select("*").order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        markSupabaseHealthy();
        return data.map((r) => mapDbScienceRow(r as Record<string, unknown>));
      }
      if (error) markSupabaseFailure();
    }
  }
  return readLocalDb().scienceItems.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function listChronicleEvents(): Promise<ChronicleEvent[]> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { data, error } = await sb
        .from("chronicle_events")
        .select("*")
        .order("sort_order", { ascending: true });
      if (!error && data && data.length > 0) {
        markSupabaseHealthy();
        return data.map((r) => mapDbChronicleRow(r as Record<string, unknown>));
      }
      if (error) markSupabaseFailure();
    }
  }
  return readLocalDb().chronicleEvents.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function listFavorites(ownerId: string): Promise<FavoriteItem[]> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { data, error } = await sb
        .from("user_favorites")
        .select("*")
        .eq("owner_id", ownerId)
        .order("position", { ascending: true });
      if (!error && data) {
        markSupabaseHealthy();
        return data.map((r) => ({
          id: String(r.item_id),
          type: String(r.item_type || "收藏"),
          title: String(r.title),
          subtitle: String(r.subtitle || ""),
          img: String(r.img || "/assets/2.webp"),
          isIcon: Boolean(r.is_icon),
          href: String(r.href || "/"),
          position: Number(r.position ?? 0),
        }));
      }
      if (error) markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  return (db.favorites[ownerId] || []).slice().sort((a, b) => a.position - b.position);
}

export async function toggleFavorite(
  ownerId: string,
  item: Omit<FavoriteItem, "position">
): Promise<{ added: boolean; items: FavoriteItem[] }> {
  const current = await listFavorites(ownerId);
  const exists = current.some((x) => x.id === item.id);
  let next: FavoriteItem[];
  let added = false;

  if (exists) {
    next = current.filter((x) => x.id !== item.id).map((x, idx) => ({ ...x, position: idx }));
  } else {
    added = true;
    next = [{ ...item, position: 0 }, ...current].map((x, idx) => ({ ...x, position: idx }));
  }

  await replaceFavorites(ownerId, next);
  return { added, items: next };
}

export async function reorderFavorites(ownerId: string, orderedIds: string[]): Promise<FavoriteItem[]> {
  const current = await listFavorites(ownerId);
  const map = new Map(current.map((it) => [it.id, it]));
  const next: FavoriteItem[] = [];
  for (const id of orderedIds) {
    const found = map.get(id);
    if (found) {
      next.push({ ...found, position: next.length });
      map.delete(id);
    }
  }
  map.forEach((it) => next.push({ ...it, position: next.length }));
  await replaceFavorites(ownerId, next);
  return next;
}

export async function removeFavorite(ownerId: string, itemId: string): Promise<FavoriteItem[]> {
  const current = await listFavorites(ownerId);
  const next = current.filter((x) => x.id !== itemId).map((x, idx) => ({ ...x, position: idx }));
  await replaceFavorites(ownerId, next);
  return next;
}

export async function mergeFavorites(
  ownerId: string,
  incoming: Array<Omit<FavoriteItem, "position">>
): Promise<FavoriteItem[]> {
  const current = await listFavorites(ownerId);
  const map = new Map<string, FavoriteItem>();
  current.forEach((it) => map.set(it.id, it));
  for (const inc of incoming) {
    if (!inc?.id || map.has(inc.id)) continue;
    map.set(inc.id, { ...inc, position: map.size });
  }
  const next = Array.from(map.values()).map((it, idx) => ({ ...it, position: idx }));
  await replaceFavorites(ownerId, next);
  return next;
}

export async function clearFavorites(ownerId: string): Promise<FavoriteItem[]> {
  await replaceFavorites(ownerId, []);
  return [];
}

async function replaceFavorites(ownerId: string, items: FavoriteItem[]): Promise<void> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const del = await sb.from("user_favorites").delete().eq("owner_id", ownerId);
      if (!del.error) {
        if (items.length === 0) {
          markSupabaseHealthy();
          return;
        }
        const rows = items.map((it, idx) => ({
          owner_id: ownerId,
          item_id: it.id,
          item_type: it.type,
          title: it.title,
          subtitle: it.subtitle,
          img: it.img,
          is_icon: it.isIcon,
          href: it.href,
          position: idx,
        }));
        const ins = await sb.from("user_favorites").insert(rows);
        if (!ins.error) {
          markSupabaseHealthy();
          return;
        }
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  db.favorites[ownerId] = items.map((it, idx) => ({ ...it, position: idx }));
  writeLocalDb(db);
}

export async function getUserLikedKeys(ownerId: string): Promise<string[]> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { data, error } = await sb
        .from("community_likes")
        .select("target_type,target_id")
        .eq("owner_id", ownerId);
      if (!error && data) {
        markSupabaseHealthy();
        return data.map((r) => `${r.target_type}:${r.target_id}`);
      }
      if (error) markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  return db.likes[ownerId] || [];
}

export async function toggleLike(
  ownerId: string,
  targetType: LikeTargetType,
  targetId: string
): Promise<{ liked: boolean; count: number; likedKeys: string[] }> {
  const key = `${targetType}:${targetId}`;
  const db = readLocalDb();

  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const existing = await sb
        .from("community_likes")
        .select("target_id")
        .eq("owner_id", ownerId)
        .eq("target_type", targetType)
        .eq("target_id", targetId)
        .maybeSingle();

      if (!existing.error) {
        let liked = false;
        if (existing.data) {
          await sb
            .from("community_likes")
            .delete()
            .eq("owner_id", ownerId)
            .eq("target_type", targetType)
            .eq("target_id", targetId);
        } else {
          liked = true;
          await sb.from("community_likes").insert({
            owner_id: ownerId,
            target_type: targetType,
            target_id: targetId,
          });
        }

        let count = 0;
        if (targetType === "model" || targetType === "science") {
          const table = targetType === "model" ? "ai_models" : "science_items";
          const row = await sb.from(table).select("likes_count").eq("id", targetId).maybeSingle();
          const currentCount = Number(row.data?.likes_count ?? 0);
          count = Math.max(0, currentCount + (liked ? 1 : -1));
          await sb.from(table).update({ likes_count: count }).eq("id", targetId);
        }
        const likedKeys = await getUserLikedKeys(ownerId);
        markSupabaseHealthy();
        return { liked, count, likedKeys };
      }
      markSupabaseFailure();
    }
  }

  const userLikes = new Set(db.likes[ownerId] || []);
  let liked = false;
  if (userLikes.has(key)) {
    userLikes.delete(key);
  } else {
    userLikes.add(key);
    liked = true;
  }
  db.likes[ownerId] = Array.from(userLikes);

  let count = 0;
  if (targetType === "model") {
    const model = db.aiModels.find((m) => m.id === targetId);
    if (model) {
      model.likesCount = Math.max(0, model.likesCount + (liked ? 1 : -1));
      count = model.likesCount;
    }
  } else if (targetType === "science") {
    const sci = db.scienceItems.find((s) => s.id === targetId);
    if (sci) {
      sci.likesCount = Math.max(0, sci.likesCount + (liked ? 1 : -1));
      count = sci.likesCount;
    }
  } else {
    const cur = db.nasaLikeCounts[targetId] || 0;
    count = Math.max(0, cur + (liked ? 1 : -1));
    db.nasaLikeCounts[targetId] = count;
  }

  writeLocalDb(db);
  return { liked, count, likedKeys: db.likes[ownerId] };
}

export async function listComments(channel: string = "all"): Promise<CommentItem[]> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      let query = sb.from("community_comments").select("*").order("created_at", { ascending: false });
      if (channel && channel !== "all") {
        query = query.eq("channel", channel);
      }
      const { data, error } = await query.limit(100);
      if (!error && data) {
        markSupabaseHealthy();
        return data.map((r) => ({
          id: String(r.id),
          channel: (r.channel as CommentChannel) || "space",
          authorId: String(r.author_id || ""),
          authorName: String(r.author_name || "匿名观测者"),
          content: String(r.content || ""),
          createdAt: String(r.created_at || new Date().toISOString()),
        }));
      }
      if (error) markSupabaseFailure();
    }
  }

  const all = readLocalDb()
    .comments.slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return channel && channel !== "all" ? all.filter((c) => c.channel === channel) : all;
}

export async function addComment(input: {
  channel: CommentChannel;
  authorId: string;
  authorName: string;
  content: string;
}): Promise<CommentItem> {
  const newItem: CommentItem = {
    id: `cmt_${crypto.randomUUID().slice(0, 12)}`,
    channel: input.channel,
    authorId: input.authorId,
    authorName: input.authorName,
    content: input.content,
    createdAt: new Date().toISOString(),
  };

  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("community_comments").insert({
        id: newItem.id,
        channel: newItem.channel,
        author_id: newItem.authorId,
        author_name: newItem.authorName,
        content: newItem.content,
        created_at: newItem.createdAt,
      });
      if (!error) {
        markSupabaseHealthy();
        return newItem;
      }
      markSupabaseFailure();
    }
  }

  const db = readLocalDb();
  db.comments.unshift(newItem);
  writeLocalDb(db);
  return newItem;
}

export async function deleteComment(id: string): Promise<void> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("community_comments").delete().eq("id", id);
      if (!error) {
        markSupabaseHealthy();
        return;
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  db.comments = db.comments.filter((c) => c.id !== id);
  writeLocalDb(db);
}

/* ===== 管理员 CRUD 方法 ===== */

export async function upsertAiModel(model: AIModel): Promise<AIModel> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("ai_models").upsert({
        id: model.id,
        name: model.name,
        vendor: model.vendor,
        eco: model.eco,
        category: model.category,
        theme_key: model.themeKey,
        icon: model.icon,
        icon_class: model.iconClass,
        url: model.url,
        flagship_series: model.flagshipSeries,
        context_window: model.contextWindow,
        modalities: model.modalities,
        capabilities: model.capabilities,
        description: model.description,
        strength: model.strength,
        tip: model.tip,
        tags: model.tags,
        sort_order: model.sortOrder,
        likes_count: model.likesCount,
        updated_at: new Date().toISOString(),
      });
      if (!error) {
        markSupabaseHealthy();
        return model;
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  const idx = db.aiModels.findIndex((m) => m.id === model.id);
  if (idx >= 0) db.aiModels[idx] = model;
  else db.aiModels.push(model);
  writeLocalDb(db);
  return model;
}

export async function deleteAiModel(id: string): Promise<void> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("ai_models").delete().eq("id", id);
      if (!error) {
        markSupabaseHealthy();
        return;
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  db.aiModels = db.aiModels.filter((m) => m.id !== id);
  writeLocalDb(db);
}

export async function upsertScienceItem(item: ScienceItem): Promise<ScienceItem> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("science_items").upsert({
        id: item.id,
        title: item.title,
        tag: item.tag,
        category: item.category,
        src: item.src,
        width: item.width,
        height: item.height,
        summary: item.summary,
        detail_desc: item.detailDesc,
        credit: item.credit,
        sort_order: item.sortOrder,
        likes_count: item.likesCount,
        updated_at: new Date().toISOString(),
      });
      if (!error) {
        markSupabaseHealthy();
        return item;
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  const idx = db.scienceItems.findIndex((s) => s.id === item.id);
  if (idx >= 0) db.scienceItems[idx] = item;
  else db.scienceItems.push(item);
  writeLocalDb(db);
  return item;
}

export async function deleteScienceItem(id: string): Promise<void> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("science_items").delete().eq("id", id);
      if (!error) {
        markSupabaseHealthy();
        return;
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  db.scienceItems = db.scienceItems.filter((s) => s.id !== id);
  writeLocalDb(db);
}

export async function upsertChronicleEvent(event: ChronicleEvent): Promise<ChronicleEvent> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("chronicle_events").upsert({
        id: event.id,
        year: event.year,
        track: event.track,
        title: event.title,
        description: event.description,
        sort_order: event.sortOrder,
        updated_at: new Date().toISOString(),
      });
      if (!error) {
        markSupabaseHealthy();
        return event;
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  const idx = db.chronicleEvents.findIndex((e) => e.id === event.id);
  if (idx >= 0) db.chronicleEvents[idx] = event;
  else db.chronicleEvents.push(event);
  writeLocalDb(db);
  return event;
}

export async function deleteChronicleEvent(id: string): Promise<void> {
  if (canTrySupabase()) {
    const sb = getSupabaseServerClient();
    if (sb) {
      const { error } = await sb.from("chronicle_events").delete().eq("id", id);
      if (!error) {
        markSupabaseHealthy();
        return;
      }
      markSupabaseFailure();
    }
  }
  const db = readLocalDb();
  db.chronicleEvents = db.chronicleEvents.filter((e) => e.id !== id);
  writeLocalDb(db);
}
