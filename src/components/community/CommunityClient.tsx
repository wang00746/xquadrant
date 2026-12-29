"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageSquare, Pin, Send, Trophy } from "lucide-react";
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

const TOPIC_PROMPTS: Array<{ channel: CommentChannel; label: string; starter: string }> = [
  {
    channel: "ai",
    label: "我日常最常用的 AI",
    starter: "我平时最常用的是 ___ ，主要拿它来做 ___ ，体感上：",
  },
  {
    channel: "space",
    label: "最震撼我的深空影像",
    starter: "今天在展厅里最打动我的影像是 ___ ，因为它让我想到：",
  },
  {
    channel: "feedback",
    label: "给站点提个建议",
    starter: "如果「未知象限」能增加 ___ 功能或科普内容，我会更常来看：",
  },
];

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
    <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-5 sm:py-7">
      <section className="uq-panel mb-6 px-6 py-7 sm:px-9">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c589]/25 bg-[#e8c589]/[0.08] px-3 py-1 font-mono text-[11px] tracking-wider text-[#e8c589]">
          COMMUNITY · REALTIME RANKING &amp; LOGBOOK
        </div>
        <BlurText text="观测社区 · 热度与留言板" className="mb-2 text-[26px] font-semibold text-[#f5f5f7] sm:text-[30px]" />
        <p className="max-w-[740px] text-[14.5px] leading-7 text-[#9a9aa3]">
          每一票点赞和每一条留言都来自真实访客，绝不预置假数据。投下你喜欢的那一张，或者聊聊你日常用得最顺手的 AI。
        </p>
      </section>

      {/* 双列热度排行 */}
      <section id="ranking-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#e8c589]" />
          <h2 className="text-xl font-semibold text-[#f5f5f7]">实时点赞热度榜</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#f5f5f7]">AI 模型关注榜</h3>
              <span className="text-xs text-[#787882]">
                {hasModelLikes ? "按真实点赞实时排序" : "按推荐序展示 · 点亮红心投第一票"}
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              {topModels.map((m, idx) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#09090b] px-3 py-2.5"
                >
                  <span
                    className={`w-6 text-center font-mono text-sm font-semibold ${
                      m.likesCount > 0 && idx === 0
                        ? "text-[#e8c589]"
                        : m.likesCount > 0 && idx === 1
                          ? "text-[#d2d2d7]"
                          : "text-[#787882]"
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
                    <strong className="block truncate text-sm text-[#f5f5f7]">{m.name}</strong>
                    <span className="block truncate text-xs text-[#787882]">{m.vendor}</span>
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

          <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#f5f5f7]">深空与科学影像榜</h3>
              <span className="text-xs text-[#787882]">
                {hasScienceLikes ? "按真实点赞实时排序" : "按馆藏序展示 · 点亮红心投第一票"}
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              {topScience.map((s, idx) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-[#09090b] px-3 py-2.5"
                >
                  <span
                    className={`w-6 text-center font-mono text-sm font-semibold ${
                      s.likesCount > 0 && idx === 0
                        ? "text-[#e8c589]"
                        : s.likesCount > 0 && idx === 1
                          ? "text-[#d2d2d7]"
                          : "text-[#787882]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <img src={s.src} alt={s.title} className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <strong className="block truncate text-sm text-[#f5f5f7]">{s.title}</strong>
                    <span className="block truncate text-xs text-[#787882]">{s.tag}</span>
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
          <MessageSquare className="h-5 w-5 text-[#e8c589]" />
          <h2 className="text-xl font-semibold text-[#f5f5f7]">观测笔记与留言板</h2>
        </div>

        {/* 站长置顶破冰卡（坦诚声明为站长引导，绝不伪造路人数据） */}
        <article className="mb-5 rounded-2xl border border-[#e8c589]/28 bg-[#141310] p-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8c589] px-2.5 py-0.5 text-[11px] font-semibold text-[#09090b]">
              <Pin className="h-3 w-3" />
              站长置顶
            </span>
            <strong className="text-sm text-[#f5f5f7]">欢迎来到「未知象限」</strong>
          </div>
          <p className="text-[13.5px] leading-7 text-[#d2d2d7]">
            为了保持纯粹真实，这里清空了所有测试假数据，所以你看到的每一条访客留言和每一个点赞都会是真实的记录。如果你刚好逛到这儿，欢迎挑个话题聊两句：
            <br />
            1. 你平时用得最顺手的 AI 工具是哪一款？主要拿它解决什么问题？
            <br />
            2. 展厅里哪张深空影像或哪个物理小实验最有意思，或者还想看什么新专题？
          </p>
        </article>

        <form onSubmit={submitComment} className="mb-6 rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#787882]">话题灵感：</span>
            {TOPIC_PROMPTS.map((tp) => (
              <button
                key={tp.label}
                type="button"
                onClick={() => {
                  setPostChannel(tp.channel);
                  setContent(tp.starter);
                }}
                className="cursor-pointer rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-[#d2d2d7] transition-colors hover:border-[#e8c589]/40 hover:text-[#e8c589]"
              >
                {tp.label}
              </button>
            ))}
          </div>

          <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-[#9a9aa3]">
              你的昵称
              <input
                id="commentAuthorInput"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="例如：星际观察员"
                maxLength={24}
                className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-[#f5f5f7] outline-none focus:border-[#e8c589]/45"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#9a9aa3]">
              话题频道
              <select
                value={postChannel}
                onChange={(e) => setPostChannel(e.target.value as CommentChannel)}
                className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-[#f5f5f7] outline-none focus:border-[#e8c589]/45"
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
            placeholder="写下你的观测笔记、模型体验，或给「未知象限」提建议…"
            maxLength={500}
            className="mb-3 w-full resize-y rounded-xl border border-white/14 bg-[#070709] p-3 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/45"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs text-[#787882]">{content.length} / 500</span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#e8c589] px-5 py-2 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5] disabled:opacity-60"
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
            <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0b0b0d] py-10 text-center text-sm text-[#787882]">
              还没有访客留言，点击上方任意「话题灵感」就可以轻松发第一条。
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
                  className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="text-sm text-[#f5f5f7]">{c.authorName}</strong>
                      <span className="rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2 py-0.5 text-[11px] font-medium text-[#e8c589]">
                        {CHANNEL_LABELS[c.channel]}
                      </span>
                    </div>
                    <time className="font-mono text-xs text-[#787882]">
                      {new Date(c.createdAt).toLocaleString("zh-CN", {
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap text-[14px] leading-7 text-[#d2d2d7]">{c.content}</p>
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
