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
          className="fixed inset-0 z-[160] flex items-center justify-center bg-[#04060b]/88 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightboxTitle"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-[960px] flex-col overflow-hidden rounded-[20px] border border-[#8ab4ff]/25 bg-[#0e141f] shadow-[0_24px_68px_rgba(0,0,0,0.72)]"
          >
            <div className="relative flex min-h-[240px] max-h-[62vh] shrink-0 items-center justify-center bg-[#05080e]">
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="关闭大图"
                className="absolute top-3.5 right-3.5 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#070a0f]/75 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
              {lightbox.items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(lightbox.index - 1)}
                    aria-label="上一张"
                    className="absolute left-4 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#070a0f]/70 text-white hover:bg-white/20"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(lightbox.index + 1)}
                    aria-label="下一张"
                    className="absolute right-4 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#070a0f]/70 text-white hover:bg-white/20"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <img src={item.src} alt={item.alt || item.title} className="max-h-[62vh] w-full object-contain" />
            </div>

            <div className="overflow-y-auto border-t border-[#8ab4ff]/12 bg-[#101621] px-6 py-5">
              <span className="mb-2.5 inline-block rounded-full border border-[#8ab4ff]/30 bg-[#58a6ff]/12 px-2.5 py-0.5 text-xs font-bold text-[#8ab4ff]">
                {item.tag}
              </span>
              <h3 id="lightboxTitle" className="mb-2 text-xl font-bold text-[#f5f7fb]">
                {item.title}
              </h3>
              <p className="mb-3.5 text-sm leading-7 text-[#f5f7fb]/88">{item.desc}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 text-xs text-[#8696b0]">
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
