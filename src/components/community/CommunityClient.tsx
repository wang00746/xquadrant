"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageSquare, Send, Trophy } from "lucide-react";
import type { AIModel, CommentChannel, CommentItem, ScienceItem } from "@/lib/seed-data";
import { useApp } from "@/components/providers/AppProvider";
import { BlurText } from "@/components/motion/BlurText";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { AnimatedLikeButton } from "@/components/motion/AnimatedLikeButton";
import { BookmarkNav } from "@/components/layout/BookmarkNav";

const CHANNELS = [
  { key: "all" as const, label: "全部动态" },
  { key: "space" as const, label: "深空观测" },
  { key: "ai" as const, label: "AI 实战" },
  { key: "feedback" as const, label: "站点建议" },
];

const CHANNEL_LABELS: Record<CommentChannel, string> = {
  space: "深空观测",
  ai: "AI 实战",
  feedback: "站点建议",
};

export function CommunityClient({
  initialModels,
  initialScience,
  initialComments,
}: {
  initialModels: AIModel[];
  initialScience: ScienceItem[];
  initialComments: CommentItem[];
}) {
  const { likedKeys, toggleLike, showToast, user } = useApp();
  const [models, setModels] = useState(initialModels);
  const [science, setScience] = useState(initialScience);
  const [comments, setComments] = useState(initialComments);
  const [filterChannel, setFilterChannel] = useState<"all" | CommentChannel>("all");

  const [postChannel, setPostChannel] = useState<CommentChannel>("space");
  const [authorName, setAuthorName] = useState(user?.email?.split("@")[0] || "");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const topModels = [...models].sort((a, b) => b.likesCount - a.likesCount).slice(0, 5);
  const topScience = [...science].sort((a, b) => b.likesCount - a.likesCount).slice(0, 5);
  const hasModelLikes = topModels.some((m) => m.likesCount > 0);
  const hasScienceLikes = topScience.some((s) => s.likesCount > 0);
  const visibleComments =
    filterChannel === "all" ? comments : comments.filter((c) => c.channel === filterChannel);

  const handleLike = async (type: "model" | "science", id: string) => {
    const res = await toggleLike(type, id);
    if (!res) return;
    if (type === "model") {
      setModels((prev) => prev.map((m) => (m.id === id ? { ...m, likesCount: res.count } : m)));
    } else {
      setScience((prev) => prev.map((s) => (s.id === id ? { ...s, likesCount: res.count } : s)));
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (trimmed.length < 2) {
      showToast("请输入至少 2 个字的观测心得");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: postChannel,
          authorName: authorName.trim() || user?.email?.split("@")[0] || "匿名观测者",
          content: trimmed,
        }),
      });
      const data = (await res.json()) as { item?: CommentItem; error?: string };
      if (!res.ok || !data.item) {
        showToast(data.error || "发布失败，请稍后重试");
        return;
      }
      setComments((prev) => [data.item!, ...prev]);
      setContent("");
      showToast("发布成功！");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 py-7">
      <section className="uq-panel mb-6 bg-gradient-to-br from-[#10192a]/92 to-[#0e131e]/92 px-7 py-7 sm:px-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/30 bg-[#2dd4bf]/[0.09] px-3 py-1 font-mono text-xs tracking-wider text-[#2dd4bf]">
          COMMUNITY · REALTIME RANKING &amp; LOGBOOK
        </div>
        <BlurText text="观测社区 · 热度排行与讨论区" className="mb-2 text-[28px] font-bold text-[#f5f7fb]" />
        <p className="max-w-[780px] text-[14.5px] text-[#98a6be]">
          看看大家最关注的 AI 模型与深空影像，也欢迎留下你的观测心得与使用体验。
        </p>
      </section>

      {/* 双列热度排行 */}
      <section id="ranking-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#f6c453]" />
          <h2 className="text-xl font-bold text-[#f5f7fb]">实时点赞热度榜</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#151c29] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#8ab4ff]">热门 AI 模型 Top 5</h3>
              {!hasModelLikes && <span className="text-xs text-[#8696b0]">尚无点赞，投出第一票</span>}
            </div>
            <div className="flex flex-col gap-2.5">
              {topModels.map((m, idx) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0e141f] px-3 py-2.5"
                >
                  <span
                    className={`w-6 text-center font-mono text-sm font-bold ${
                      m.likesCount > 0 && idx === 0
                        ? "text-[#f6c453]"
                        : m.likesCount > 0 && idx === 1
                          ? "text-[#cbd5e1]"
                          : "text-[#677792]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <img
                    src={m.icon}
                    alt={m.name}
                    className={`h-6 w-6 object-contain ${
                      m.iconClass === "is-invert"
                        ? "ai-icon-invert"
                        : m.iconClass === "is-bright"
                          ? "ai-icon-bright"
                          : m.iconClass === "is-round"
                            ? "rounded-full object-cover"
                            : ""
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm text-[#f5f7fb]">{m.name}</strong>
                    <span className="block truncate text-xs text-[#8696b0]">{m.vendor}</span>
                  </div>
                  <AnimatedLikeButton
                    liked={likedKeys.has(`model:${m.id}`)}
                    count={m.likesCount}
                    onToggle={() => void handleLike("model", m.id)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#151c29] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#2dd4bf]">热门深空与科学影像 Top 5</h3>
              {!hasScienceLikes && <span className="text-xs text-[#8696b0]">尚无点赞，投出第一票</span>}
            </div>
            <div className="flex flex-col gap-2.5">
              {topScience.map((s, idx) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#0e141f] px-3 py-2.5"
                >
                  <span
                    className={`w-6 text-center font-mono text-sm font-bold ${
                      s.likesCount > 0 && idx === 0
                        ? "text-[#f6c453]"
                        : s.likesCount > 0 && idx === 1
                          ? "text-[#cbd5e1]"
                          : "text-[#677792]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <img src={s.src} alt={s.title} className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm text-[#f5f7fb]">{s.title}</strong>
                    <span className="block truncate text-xs text-[#8696b0]">{s.tag}</span>
                  </div>
                  <AnimatedLikeButton
                    liked={likedKeys.has(`science:${s.id}`)}
                    count={s.likesCount}
                    onToggle={() => void handleLike("science", s.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 观测讨论与留言区 */}
      <section id="comments-section" className="uq-panel p-6 sm:p-8">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[#2dd4bf]" />
          <h2 className="text-xl font-bold text-[#f5f7fb]">观测笔记与留言板</h2>
        </div>

        <form onSubmit={submitComment} className="mb-6 rounded-2xl border border-[#8ab4ff]/16 bg-[#151c29] p-4 sm:p-5">
          <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-[#98a6be]">
              你的昵称
              <input
                id="commentAuthorInput"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="例如：星际观察员"
                maxLength={24}
                className="rounded-xl border border-[#8ab4ff]/20 bg-[#090d14] px-3.5 py-2 text-sm text-[#f5f7fb] outline-none focus:border-[#8ab4ff]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#98a6be]">
              话题频道
              <select
                value={postChannel}
                onChange={(e) => setPostChannel(e.target.value as CommentChannel)}
                className="rounded-xl border border-[#8ab4ff]/20 bg-[#090d14] px-3.5 py-2 text-sm text-[#f5f7fb] outline-none focus:border-[#8ab4ff]"
              >
                <option value="space">深空观测</option>
                <option value="ai">AI 实战</option>
                <option value="feedback">站点建议</option>
              </select>
            </label>
          </div>
          <textarea
            id="commentContentInput"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="分享你的观测心得、喜欢的 AI 模型体验，或给「未知象限」提建议…"
            maxLength={500}
            className="mb-3 w-full resize-y rounded-xl border border-[#8ab4ff]/20 bg-[#090d14] p-3 text-sm text-[#f5f7fb] outline-none placeholder:text-[#677792] focus:border-[#8ab4ff]"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-[#8696b0]">{content.length} / 500</span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f5f7fb] px-5 py-2 text-sm font-bold text-[#070a0f] hover:bg-white disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "发布中…" : "发布留言"}
            </button>
          </div>
        </form>

        <div className="mb-4">
          <SpringTabs
            layoutId="community-channel-tabs"
            options={CHANNELS}
            value={filterChannel}
            onChange={setFilterChannel}
          />
        </div>

        <div className="flex flex-col gap-3">
          {visibleComments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#101621]/60 py-10 text-center text-sm text-[#8696b0]">
              还没有留言，欢迎发第一条观测笔记。
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {visibleComments.map((c) => (
                <motion.article
                  key={c.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-white/[0.08] bg-[#151c29] p-4"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm text-[#f5f7fb]">{c.authorName}</strong>
                      <span className="rounded-full border border-[#58a6ff]/25 bg-[#58a6ff]/10 px-2 py-0.5 text-[11px] font-bold text-[#8ab4ff]">
                        {CHANNEL_LABELS[c.channel]}
                      </span>
                    </div>
                    <time className="font-mono text-xs text-[#8696b0]">
                      {new Date(c.createdAt).toLocaleString("zh-CN", {
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap text-[14px] leading-7 text-[#d8e0ee]">{c.content}</p>
                </motion.article>
              ))}
            </AnimatePresence>
          )}
        </div>
      </section>

      <BookmarkNav
        title="观测社区"
        items={[
          { href: "#ranking-section", label: "热度排行榜" },
          { href: "#comments-section", label: "观测留言板" },
          { href: "#site-footer", label: "底部导航" },
        ]}
        extraLinks={[
          { href: "/", label: "探索大厅 →" },
          { href: "/models", label: "AI 选型台 →" },
          { href: "/lab", label: "科学展厅 →" },
          { href: "#", label: "回到顶部 ↑" },
        ]}
      />
    </main>
  );
}
