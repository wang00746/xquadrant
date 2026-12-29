"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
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

  return (
    <AnimatePresence>
      {lightbox.open && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeLightbox}
          className="fixed inset-0 z-[160] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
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
            className="flex max-h-[90vh] w-full max-w-[980px] flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#0d0d10]"
          >
            <div className="relative flex min-h-[240px] max-h-[60vh] shrink-0 items-center justify-center bg-black">
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="关闭大图"
                className="absolute top-3.5 right-3.5 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
              {lightbox.items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(lightbox.index - 1)}
                    aria-label="上一张"
                    className="absolute left-4 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-white/20"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(lightbox.index + 1)}
                    aria-label="下一张"
                    className="absolute right-4 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/70 text-white hover:bg-white/20"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <img src={item.src} alt={item.alt || item.title} className="max-h-[60vh] w-full object-contain" />
            </div>

            <div className="overflow-y-auto border-t border-white/[0.08] bg-[#0f0f13] px-6 py-5">
              <span className="mb-2 inline-block rounded-full border border-[#e8c589]/30 bg-[#e8c589]/10 px-2.5 py-0.5 text-xs font-medium text-[#e8c589]">
                {item.tag}
              </span>
              <h3 id="lightboxTitle" className="mb-2 text-xl font-semibold text-[#f5f5f7]">
                {item.title}
              </h3>
              <p className="mb-3 text-[14px] leading-7 text-[#d2d2d7]">{item.desc}</p>

              {(item.rawEnTitle || item.rawEnDesc) && (
                <details className="mb-3 rounded-xl border border-white/[0.08] bg-[#141418] px-4 py-2.5 text-xs text-[#9a9aa3]">
                  <summary className="cursor-pointer select-none font-medium text-[#d2d2d7]">
                    查看 NASA 英文原始档案
                  </summary>
                  <div className="mt-2 space-y-1 leading-6">
                    {item.rawEnTitle && <p className="font-semibold text-[#f5f5f7]">{item.rawEnTitle}</p>}
                    {item.rawEnDesc && <p>{item.rawEnDesc}</p>}
                  </div>
                </details>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 text-xs text-[#787882]">
                <span>{item.credit}</span>
                <span className="font-mono">
                  {lightbox.index + 1} / {lightbox.items.length}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
