import { NextRequest, NextResponse } from "next/server";
import { attachGuestCookie, resolveOwnerIdentity } from "@/lib/identity";
import {
  clearFavorites,
  listFavorites,
  mergeFavorites,
  removeFavorite,
  reorderFavorites,
  toggleFavorite,
} from "@/lib/store";
import type { FavoriteItem } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const items = await listFavorites(identity.ownerId);
  const res = NextResponse.json({ items, isGuest: identity.isGuest });
  attachGuestCookie(res, identity);
  return res;
}

export async function POST(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const body = (await req.json().catch(() => ({}))) as {
    action?: "toggle" | "merge" | "clear";
    item?: Omit<FavoriteItem, "position">;
    items?: Array<Omit<FavoriteItem, "position">>;
  };

  if (body.action === "clear") {
    const items = await clearFavorites(identity.ownerId);
    const res = NextResponse.json({ items });
    attachGuestCookie(res, identity);
    return res;
  }

  if (body.action === "merge" && Array.isArray(body.items)) {
    const items = await mergeFavorites(identity.ownerId, body.items);
    const res = NextResponse.json({ items });
    attachGuestCookie(res, identity);
    return res;
  }

  if (body.action === "toggle" && body.item?.id) {
    const result = await toggleFavorite(identity.ownerId, {
      id: String(body.item.id),
      type: String(body.item.type || "收藏"),
      title: String(body.item.title || "未命名"),
      subtitle: String(body.item.subtitle || ""),
      img: String(body.item.img || "/assets/2.webp"),
      isIcon: Boolean(body.item.isIcon),
      href: String(body.item.href || "/"),
    });
    const res = NextResponse.json(result);
    attachGuestCookie(res, identity);
    return res;
  }

  return NextResponse.json({ error: "无效的收藏操作请求" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const body = (await req.json().catch(() => ({}))) as { orderedIds?: string[] };
  if (!Array.isArray(body.orderedIds)) {
    return NextResponse.json({ error: "缺少 orderedIds 数组" }, { status: 400 });
  }
  const items = await reorderFavorites(identity.ownerId, body.orderedIds.map(String));
  const res = NextResponse.json({ items });
  attachGuestCookie(res, identity);
  return res;
}

export async function DELETE(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "缺少 id 参数" }, { status: 400 });
  }
  const items = await removeFavorite(identity.ownerId, id);
  const res = NextResponse.json({ items });
  attachGuestCookie(res, identity);
  return res;
}
