"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CheckCircle2, ExternalLink, Info, Star, X } from "lucide-react";
import { AI_MODEL_INSIGHTS, type AIModel } from "@/lib/seed-data";
import { useApp } from "@/components/providers/AppProvider";

interface ModelDetailModalProps {
  model: AIModel | null;
  onClose: () => void;
  showCompareLink?: boolean;
  onPickCompare?: (id: string) => void;
}

function getIconClass(cls: string) {
  if (cls === "is-invert") return "ai-icon-invert";
  if (cls === "is-bright") return "ai-icon-bright";
  if (cls === "is-round") return "rounded-full object-cover";
  return "";
}

export function ModelDetailModal({
  model,
  onClose,
  showCompareLink = true,
  onPickCompare,
}: ModelDetailModalProps) {
  const { favorites, toggleFavorite } = useApp();
  const favId = model ? `ai-${model.id}` : "";
  const isFav = model ? favorites.some((f) => f.id === favId) : false;
  const insight = model ? AI_MODEL_INSIGHTS[model.id] : undefined;

  useEffect(() => {
    if (!model) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [model, onClose]);

  return (
    <AnimatePresence>
      {model && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[170] flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modelDetailTitle"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#0d0d10]"
          >
            {/* 头部 */}
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-white/10 bg-[#1a1a1f]">
                  <img
                    src={model.icon}
                    alt={model.name}
                    className={`h-7 w-7 object-contain ${getIconClass(model.iconClass)}`}
                  />
                </div>
                <div>
                  <h3 id="modelDetailTitle" className="text-xl font-semibold text-[#f5f5f7]">
                    {model.name}
                  </h3>
                  <p className="text-[13px] text-[#9a9aa3]">
                    {model.vendor} · {model.eco}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭模型档案"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#d2d2d7] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 正文 */}
            <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
              <p className="text-[14.5px] leading-7 text-[#d2d2d7]">{model.description}</p>

              {/* 关键参数网格 */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-[#141418] px-3.5 py-3">
                  <span className="block text-[11px] text-[#787882]">代表系列</span>
                  <strong className="mt-0.5 block font-mono text-[13px] text-[#f5f5f7]">{model.flagshipSeries}</strong>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#141418] px-3.5 py-3">
                  <span className="block text-[11px] text-[#787882]">官方上下文</span>
                  <strong className="mt-0.5 block font-mono text-[13px] text-[#e8c589]">{model.contextWindow}</strong>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#141418] px-3.5 py-3">
                  <span className="block text-[11px] text-[#787882]">原生模态</span>
                  <strong className="mt-0.5 block text-[12.5px] text-[#d2d2d7]">{model.modalities}</strong>
                </div>
              </div>

              {insight && (
                <>
                  <div>
                    <h4 className="mb-2.5 text-xs font-semibold tracking-wider text-[#e8c589]">核心亮点</h4>
                    <ul className="flex flex-col gap-2">
                      {insight.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 text-[13.5px] leading-6 text-[#d2d2d7]">
                          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#e8c589]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="mb-2.5 text-xs font-semibold tracking-wider text-[#9a9aa3]">需要注意的局限</h4>
                    <ul className="flex flex-col gap-2">
                      {insight.caveats.map((c) => (
                        <li key={c} className="flex items-start gap-2 text-[13.5px] leading-6 text-[#9a9aa3]">
                          <Info className="mt-1 h-4 w-4 shrink-0 text-[#787882]" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#e8c589]/25 bg-[#e8c589]/[0.07] px-4 py-3 text-[13.5px] text-[#f3d7a5]">
                    <span className="font-semibold">一句话建议：</span>
                    {insight.bestFor}
                  </div>
                </>
              )}
            </div>

            {/* 底部操作 */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/[0.08] bg-[#09090b] px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void toggleFavorite({
                      id: favId,
                      type: "AI 模型",
                      title: model.name,
                      subtitle: `${model.vendor} · ${model.tags[0] || "大模型"}`,
                      img: model.icon,
                      isIcon: true,
                      href: "/models",
                    })
                  }
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    isFav
                      ? "border-[#e8c589]/45 bg-[#e8c589]/15 text-[#e8c589]"
                      : "border-white/14 bg-white/[0.04] text-[#d2d2d7] hover:bg-white/10"
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${isFav ? "fill-[#e8c589]" : ""}`} />
                  {isFav ? "已收藏" : "收藏"}
                </button>
                <a
                  href={model.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-[#d2d2d7] no-underline hover:bg-white/10 hover:text-white"
                >
                  直达官网
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {onPickCompare ? (
                <button
                  type="button"
                  onClick={() => {
                    onPickCompare(model.id);
                    onClose();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#e8c589] px-4 py-2 text-xs font-semibold text-[#09090b] hover:bg-[#f3d7a5]"
                >
                  载入上方对比
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                showCompareLink && (
                  <Link
                    href={`/models?a=${encodeURIComponent(model.id)}#compare-section`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e8c589] px-4 py-2 text-xs font-semibold text-[#09090b] no-underline hover:bg-[#f3d7a5]"
                  >
                    前往规格对比
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
