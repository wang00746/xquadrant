import { NextRequest, NextResponse } from "next/server";
import { attachGuestCookie, resolveOwnerIdentity } from "@/lib/identity";
import { getStorageStatus, getUserLikedKeys, listAiModels, listChronicleEvents, listScienceItems } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const [models, science, chronicle, likedKeys, status] = await Promise.all([
    listAiModels(),
    listScienceItems(),
    listChronicleEvents(),
    getUserLikedKeys(identity.ownerId),
    getStorageStatus(),
  ]);

  const res = NextResponse.json({
    models,
    science,
    chronicle,
    likedKeys,
    storageMode: status.mode,
    aiProxyConfigured: status.aiProxyConfigured,
  });
  attachGuestCookie(res, identity);
  return res;
}
