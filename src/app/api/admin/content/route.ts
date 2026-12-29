import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/identity";
import { SUPABASE_SCHEMA_SQL } from "@/lib/schema-sql";
import {
  deleteAiModel,
  deleteChronicleEvent,
  deleteScienceItem,
  getStorageStatus,
  listAiModels,
  listChronicleEvents,
  listComments,
  listScienceItems,
  upsertAiModel,
  upsertChronicleEvent,
  upsertScienceItem,
} from "@/lib/store";
import type { AIModel, ChronicleEvent, ScienceItem } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

function slugifyId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function GET(req: NextRequest) {
  const authed = await isAdminAuthenticated(req);
  if (!authed) {
    return NextResponse.json({ error: "未授权访问" }, { status: 401 });
  }

  if (req.nextUrl.searchParams.get("sql") === "1") {
    return NextResponse.json({ sql: SUPABASE_SCHEMA_SQL });
  }

  const [status, models, science, chronicle, comments] = await Promise.all([
    getStorageStatus(),
    listAiModels(),
    listScienceItems(),
    listChronicleEvents(),
    listComments("all"),
  ]);

  return NextResponse.json({ status, models, science, chronicle, comments });
}

export async function POST(req: NextRequest) {
  const authed = await isAdminAuthenticated(req);
  if (!authed) return NextResponse.json({ error: "未授权访问" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as {
    entity?: "models" | "science" | "chronicle";
    data?: Record<string, unknown>;
  };
  return handleUpsert(body.entity, body.data);
}

export async function PUT(req: NextRequest) {
  const authed = await isAdminAuthenticated(req);
  if (!authed) return NextResponse.json({ error: "未授权访问" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as {
    entity?: "models" | "science" | "chronicle";
    data?: Record<string, unknown>;
  };
  return handleUpsert(body.entity, body.data);
}

async function handleUpsert(entity?: string, raw?: Record<string, unknown>) {
  if (!raw || !entity) {
    return NextResponse.json({ error: "缺少 entity 或 data" }, { status: 400 });
  }

  if (entity === "models") {
    const scoresArr = Array.isArray(raw.scores) ? raw.scores : [85, 85, 85, 85, 85, 85];
    const model: AIModel = {
      id: String(raw.id || "").trim() || slugifyId("model"),
      name: String(raw.name || "").trim(),
      vendor: String(raw.vendor || "").trim(),
      eco: String(raw.eco || "国内 · 商用"),
      category: (["research", "general", "coding"].includes(String(raw.category))
        ? raw.category
        : "general") as AIModel["category"],
      themeKey: String(raw.themeKey || "deepseek"),
      icon: String(raw.icon || "/assets/home/DeepSeek图标.svg"),
      iconClass: String(raw.iconClass || ""),
      url: String(raw.url || "https://www.deepseek.com"),
      description: String(raw.description || "").trim(),
      strength: String(raw.strength || "").trim(),
      tip: String(raw.tip || "").trim() || String(raw.description || "").trim(),
      tags: Array.isArray(raw.tags)
        ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(raw.tags || "")
            .split(/[，,]/)
            .map((t) => t.trim())
            .filter(Boolean),
      scores: [
        Number(scoresArr[0] ?? 85),
        Number(scoresArr[1] ?? 85),
        Number(scoresArr[2] ?? 85),
        Number(scoresArr[3] ?? 85),
        Number(scoresArr[4] ?? 85),
        Number(scoresArr[5] ?? 85),
      ],
      sceneScores: (raw.sceneScores as Record<string, number>) || {
        multimodal: Number(scoresArr[0] ?? 85),
        reasoning: Number(scoresArr[1] ?? 85),
        coding: Number(scoresArr[2] ?? 85),
        voice: Number(scoresArr[3] ?? 85),
        longdoc: Number(scoresArr[4] ?? 85),
        opensource: Number(scoresArr[5] ?? 85),
      },
      sortOrder: Number(raw.sortOrder ?? 99),
      likesCount: Number(raw.likesCount ?? 0),
    };
    if (!model.name || !model.vendor) {
      return NextResponse.json({ error: "模型名称与厂商不能为空" }, { status: 400 });
    }
    const saved = await upsertAiModel(model);
    revalidatePath("/");
    revalidatePath("/models");
    revalidatePath("/community");
    return NextResponse.json({ item: saved });
  }

  if (entity === "science") {
    const item: ScienceItem = {
      id: String(raw.id || "").trim() || slugifyId("sci"),
      title: String(raw.title || "").trim(),
      tag: String(raw.tag || "科普影像").trim(),
      category: (["space", "experiment", "compute"].includes(String(raw.category))
        ? raw.category
        : "space") as ScienceItem["category"],
      src: String(raw.src || "/assets/home/韦伯空间望远镜.jpg").trim(),
      width: Number(raw.width ?? 1280),
      height: Number(raw.height ?? 720),
      summary: String(raw.summary || "").trim(),
      detailDesc: String(raw.detailDesc || raw.summary || "").trim(),
      credit: String(raw.credit || "未知象限科普影像库").trim(),
      sortOrder: Number(raw.sortOrder ?? 99),
      likesCount: Number(raw.likesCount ?? 0),
    };
    if (!item.title) {
      return NextResponse.json({ error: "影像标题不能为空" }, { status: 400 });
    }
    const saved = await upsertScienceItem(item);
    revalidatePath("/lab");
    revalidatePath("/community");
    return NextResponse.json({ item: saved });
  }

  if (entity === "chronicle") {
    const event: ChronicleEvent = {
      id: String(raw.id || "").trim() || slugifyId("ev"),
      year: String(raw.year || "").trim(),
      track: raw.track === "ai" ? "ai" : "space",
      title: String(raw.title || "").trim(),
      description: String(raw.description || "").trim(),
      sortOrder: Number(raw.sortOrder ?? 99),
    };
    if (!event.year || !event.title) {
      return NextResponse.json({ error: "年份与节点标题不能为空" }, { status: 400 });
    }
    const saved = await upsertChronicleEvent(event);
    revalidatePath("/chronicle");
    return NextResponse.json({ item: saved });
  }

  return NextResponse.json({ error: "不支持的 entity 类型" }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
  const authed = await isAdminAuthenticated(req);
  if (!authed) return NextResponse.json({ error: "未授权访问" }, { status: 401 });

  const entity = req.nextUrl.searchParams.get("entity");
  const id = req.nextUrl.searchParams.get("id");
  if (!entity || !id) {
    return NextResponse.json({ error: "缺少 entity 或 id 参数" }, { status: 400 });
  }

  if (entity === "models") {
    await deleteAiModel(id);
    revalidatePath("/");
    revalidatePath("/models");
    revalidatePath("/community");
  } else if (entity === "science") {
    await deleteScienceItem(id);
    revalidatePath("/lab");
    revalidatePath("/community");
  } else if (entity === "chronicle") {
    await deleteChronicleEvent(id);
    revalidatePath("/chronicle");
  } else {
    return NextResponse.json({ error: "不支持的 entity 类型" }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
