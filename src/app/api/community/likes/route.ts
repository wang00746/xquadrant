import { NextRequest, NextResponse } from "next/server";
import { attachGuestCookie, resolveOwnerIdentity } from "@/lib/identity";
import { getUserLikedKeys, listAiModels, listScienceItems, toggleLike } from "@/lib/store";
import type { LikeTargetType } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const [models, science, likedKeys] = await Promise.all([
    listAiModels(),
    listScienceItems(),
    getUserLikedKeys(identity.ownerId),
  ]);

  const topModels = [...models].sort((a, b) => b.likesCount - a.likesCount).slice(0, 5);
  const topScience = [...science].sort((a, b) => b.likesCount - a.likesCount).slice(0, 5);

  const res = NextResponse.json({ topModels, topScience, likedKeys });
  attachGuestCookie(res, identity);
  return res;
}

export async function POST(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const body = (await req.json().catch(() => ({}))) as {
    targetType?: LikeTargetType;
    targetId?: string;
  };

  if (!body.targetId || !["model", "science", "nasa"].includes(String(body.targetType))) {
    return NextResponse.json({ error: "点赞参数无效" }, { status: 400 });
  }

  const result = await toggleLike(identity.ownerId, body.targetType!, String(body.targetId));
  const res = NextResponse.json(result);
  attachGuestCookie(res, identity);
  return res;
}
