import { NextRequest, NextResponse } from "next/server";
import { attachGuestCookie, isAdminAuthenticated, resolveOwnerIdentity } from "@/lib/identity";
import { addComment, deleteComment, listComments } from "@/lib/store";
import type { CommentChannel } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const channel = req.nextUrl.searchParams.get("channel") || "all";
  const items = await listComments(channel);
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const identity = await resolveOwnerIdentity(req);
  const body = (await req.json().catch(() => ({}))) as {
    channel?: CommentChannel;
    authorName?: string;
    content?: string;
  };

  const channel: CommentChannel = ["space", "ai", "feedback"].includes(String(body.channel))
    ? (body.channel as CommentChannel)
    : "space";
  const authorName = String(body.authorName || "").trim().slice(0, 24) || "匿名观测者";
  const content = String(body.content || "").trim();

  if (content.length < 2 || content.length > 500) {
    return NextResponse.json({ error: "评论内容需在 2–500 个字符之间" }, { status: 400 });
  }

  const created = await addComment({
    channel,
    authorId: identity.ownerId,
    authorName,
    content,
  });

  const res = NextResponse.json({ item: created }, { status: 201 });
  attachGuestCookie(res, identity);
  return res;
}

export async function DELETE(req: NextRequest) {
  const authed = await isAdminAuthenticated(req);
  if (!authed) {
    return NextResponse.json({ error: "需要管理员权限" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "缺少 id 参数" }, { status: 400 });
  }
  await deleteComment(id);
  return NextResponse.json({ ok: true });
}
