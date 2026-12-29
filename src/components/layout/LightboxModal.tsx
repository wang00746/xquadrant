"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export function LightboxModal() {
  const { lightbox, closeLightbox, setLightboxIndex } = useApp();
  const item = lightbox.items[lightbox.index];

  useEffect(() => {
    if (!lightbox.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft" && lightbox.items.length > 1) setLightboxIndex(lightbox.index - 1);
      if (e.key === "ArrowRight" && lightbox.items.length > 1) setLightboxIndex(lightbox.index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, closeLightbox, setLightboxIndex]);

  const idxLabel = String(lightbox.index + 1).padStart(2, "0");
  const totalLabel = String(lightbox.items.length).padStart(2, "0");

  return (
    <AnimatePresence>
      {lightbox.open && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeLightbox}
          className="fixed inset-0 z-[160] flex items-center justify-center bg-black/92 p-3 backdrop-blur-md sm:p-5"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightboxTitle"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-[1120px] grid-cols-1 overflow-hidden rounded-[22px] border border-white/12 bg-[#0d0d10] lg:grid-cols-[1.55fr_1fr]"
          >
            {/* 固定右上角关闭按钮 */}
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="关闭大图"
              className="absolute top-3.5 right-3.5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-black/75 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>

            {/* 左侧：纯黑沉浸画布 */}
            <div className="relative flex min-h-[240px] max-h-[46vh] items-center justify-center bg-black lg:min-h-[540px] lg:max-h-[90vh]">
              {lightbox.items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(lightbox.index - 1)}
                    aria-label="上一张"
                    className="absolute left-3.5 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/65 text-white transition-colors hover:bg-white/20"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(lightbox.index + 1)}
                    aria-label="下一张"
                    className="absolute right-3.5 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/65 text-white transition-colors hover:bg-white/20"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <img
                key={item.src}
                src={item.src}
                alt={item.alt || item.title}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.dataset.fallback) {
                    target.dataset.fallback = "1";
                    target.src = item.fallbackSrc || "/assets/home/鹰星云创生之柱.jpg";
                  }
                }}
                className="h-full max-h-[46vh] w-full object-contain lg:max-h-[88vh]"
              />
            </div>

            {/* 右侧：NASA 风格结构化观测档案阅读侧栏 */}
            <div className="flex max-h-[44vh] flex-col overflow-y-auto border-t border-white/[0.08] bg-[#0d0d10] lg:max-h-[90vh] lg:border-t-0 lg:border-l">
              <div className="flex-1 px-6 pt-6 pb-5 lg:pr-14">
                {/* 档案眉标与序号 */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block rounded-full border border-[#e8c589]/30 bg-[#e8c589]/10 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-[#e8c589]">
                    {item.tag}
                  </span>
                  {lightbox.items.length > 1 && (
                    <span className="font-mono text-xs text-[#787882]">
                      {idxLabel} / {totalLabel}
                    </span>
                  )}
                </div>

                {/* 主标题 */}
                <h3 id="lightboxTitle" className="mb-5 text-[21px] font-semibold leading-snug text-[#f5f5f7]">
                  {item.title}
                </h3>

                {/* 第一段：画面解读 */}
                <div className="mb-5">
                  <h4 className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#e8c589]">
                    画面解读
                  </h4>
                  <p className="text-[14px] leading-[1.82] text-[#d2d2d7]">{item.desc}</p>
                </div>

                {/* 第二段：科学背景 */}
                {item.scienceNote && (
                  <div className="mb-5">
                    <h4 className="mb-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#7ab3ff]">
                      科学背景
                    </h4>
                    <p className="text-[13.5px] leading-[1.8] text-[#b4b4bd]">{item.scienceNote}</p>
                  </div>
                )}

                {/* NASA 式观测档案键值表（IMAGE DETAILS） */}
                <div className="mb-4 rounded-2xl border border-white/[0.08] bg-[#121215] px-4 py-1">
                  <div className="border-b border-white/[0.07] py-2.5 text-[10.5px] font-semibold tracking-[0.16em] text-[#787882]">
                    观测档案 · IMAGE DETAILS
                  </div>
                  <dl className="divide-y divide-white/[0.07] text-[12.5px]">
                    {item.mission && (
                      <div className="grid grid-cols-[74px_1fr] gap-2 py-2.5">
                        <dt className="text-[#787882]">任务/设备</dt>
                        <dd className="font-mono text-[12px] text-[#f5f5f7]">{item.mission}</dd>
                      </div>
                    )}
                    {item.location && (
                      <div className="grid grid-cols-[74px_1fr] gap-2 py-2.5">
                        <dt className="text-[#787882]">目标/尺度</dt>
                        <dd className="text-[#d2d2d7]">{item.location}</dd>
                      </div>
                    )}
                    {item.date && (
                      <div className="grid grid-cols-[74px_1fr] gap-2 py-2.5">
                        <dt className="text-[#787882]">拍摄/归档</dt>
                        <dd className="font-mono text-[12px] text-[#d2d2d7]">{item.date}</dd>
                      </div>
                    )}
                    <div className="grid grid-cols-[74px_1fr] gap-2 py-2.5">
                      <dt className="text-[#787882]">影像署名</dt>
                      <dd className="text-[#b4b4bd]">{item.credit}</dd>
                    </div>
                  </dl>
                </div>

                {/* NASA 英文原档折叠块 */}
                {(item.rawEnTitle || item.rawEnDesc) && (
                  <details className="rounded-xl border border-white/[0.08] bg-[#121215] px-4 py-2.5 text-xs text-[#9a9aa3]">
                    <summary className="cursor-pointer select-none font-medium text-[#d2d2d7]">
                      NASA Original Caption（英文原始图注）
                    </summary>
                    <div className="mt-2.5 space-y-1.5 leading-6">
                      {item.rawEnTitle && <p className="font-semibold text-[#f5f5f7]">{item.rawEnTitle}</p>}
                      {item.rawEnDesc && <p>{item.rawEnDesc}</p>}
                    </div>
                  </details>
                )}
              </div>

              {/* 底部操作条 */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#09090b] px-6 py-3.5 text-xs">
                <a
                  href={item.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#e8c589] no-underline hover:underline"
                >
                  打开原图
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <span className="font-mono text-[11px] text-[#787882]">
                  {lightbox.items.length > 1 ? "← → 切换 · Esc 关闭" : "Esc 关闭"}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
