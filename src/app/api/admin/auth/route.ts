import { NextRequest, NextResponse } from "next/server";
import { attachAdminCookie, clearAdminCookie, isAdminAuthenticated, verifyAdminPassword } from "@/lib/identity";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const authed = await isAdminAuthenticated(req);
  return NextResponse.json({ authenticated: authed });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { password?: string };
  if (!verifyAdminPassword(String(body.password || ""))) {
    return NextResponse.json({ error: "管理员口令错误（本地默认：quadrant-admin）" }, { status: 401 });
  }
  const res = NextResponse.json({ authenticated: true });
  attachAdminCookie(res);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  clearAdminCookie(res);
  return res;
}
