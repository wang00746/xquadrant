"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export function AboutModal() {
  const { aboutOpen, setAboutOpen } = useApp();

  useEffect(() => {
    if (!aboutOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAboutOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aboutOpen, setAboutOpen]);

  return (
    <AnimatePresence>
      {aboutOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setAboutOpen(false)}
          className="fixed inset-0 z-[170] flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="aboutModalTitle"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[86vh] w-full max-w-[620px] flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#0d0d10]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <img src="/assets/2.webp" alt="未知象限" width={28} height={28} className="h-7 w-7 object-contain" />
                <h3 id="aboutModalTitle" className="text-[17px] font-semibold text-[#f5f5f7]">
                  关于未知象限
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                aria-label="关闭关于窗口"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#d2d2d7] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-5 overflow-y-auto px-6 py-6 text-[14.5px] leading-7 text-[#d2d2d7]">
              <div>
                <h4 className="mb-2 text-xs font-semibold tracking-wider text-[#e8c589]">这个站是怎么来的</h4>
                <p>
                  最初只是出于一个简单的个人兴趣：平时爱看太空与航天的影像和新闻，也一直在折腾和对比各种人工智能工具。看多了深空星云的安静，又天天和不同的大模型打交道，就想干脆把这两件事放进同一个地方，做一个不浮躁、说人话、普通人也能逛得进去的线上小展厅。
                </p>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold tracking-wider text-[#e8c589]">为什么叫 xquadrant</h4>
                <p>
                  域名里的 <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[13px] text-[#f5f5f7]">x</code> 代表数学里待解的「未知数」，
                  <code className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[13px] text-[#f5f5f7]">quadrant</code> 既是坐标系里的「象限」，也是古代天文学家用来观星测角的「象限仪」。合起来就是「未知象限」——留给所有还没弄明白、却让人忍不住想多看一眼的问题。
                </p>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold tracking-wider text-[#e8c589]">数据与真实原则</h4>
                <p className="text-[13.5px] leading-7 text-[#9a9aa3]">
                  这里不编造点赞数、不放假评论，也不给大模型打主观分数。航天与天文资料整理自 NASA Images API、韦伯望远镜（JWST）、中国载人航天工程网（CMSE）、欧空局（ESA）、国家天文台公开通报及 WhereTheISS 实时轨迹接口；各 AI 模型参数与生态均以对应厂商公开文档为准。
                </p>
              </div>

              <div className="border-t border-white/[0.08] pt-4 text-xs text-[#787882]">
                如果你有更有趣的深空资料或使用心得，欢迎去「观测社区」留个言。
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
