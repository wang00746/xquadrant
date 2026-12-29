"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play, RefreshCw, Star } from "lucide-react";
import {
  BANNER_DETAILS,
  SPACE_HERO_DETAIL,
  type AIModel,
  type NasaItem,
} from "@/lib/seed-data";
import { useApp } from "@/components/providers/AppProvider";
import { BlurText } from "@/components/motion/BlurText";
import { BorderBeam } from "@/components/motion/BorderBeam";
import { MotionNumber } from "@/components/motion/MotionNumber";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { AnimatedLikeButton } from "@/components/motion/AnimatedLikeButton";
import { LiquidGlassPill } from "@/components/motion/LiquidGlassPill";
import { BookmarkNav } from "@/components/layout/BookmarkNav";

const NASA_TOPICS = [
  { key: "webb" as const, label: "韦伯星云" },
  { key: "mars" as const, label: "火星地表" },
  { key: "earth" as const, label: "空间站地球" },
  { key: "galaxy" as const, label: "深空星系" },
];

const AI_SCENES = [
  { key: "all" as const, label: "全部展示" },
  { key: "research" as const, label: "多模态科研" },
  { key: "general" as const, label: "日常全能辅助" },
  { key: "coding" as const, label: "数学与开源编程" },
];

export function HomeClient({ initialModels, storageMode }: { initialModels: AIModel[]; storageMode: string }) {
  const router = useRouter();
  const { favorites, likedKeys, toggleFavorite, toggleLike, openLightbox } = useApp();

  // 实时深空遥测
  const [voyagerKm, setVoyagerKm] = useState(25080000000);
  const [utcTime, setUtcTime] = useState({ h: 0, m: 0, s: 0 });
  useEffect(() => {
    const epochRef = Date.UTC(2026, 0, 1, 0, 0, 0);
    const update = () => {
      const now = new Date();
      const secSince = Math.max(0, (now.getTime() - epochRef) / 1000);
      setVoyagerKm(Math.floor(25080000000 + secSince * 16.99));
      setUtcTime({ h: now.getUTCHours(), m: now.getUTCMinutes(), s: now.getUTCSeconds() });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  // 焦点轮播
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % BANNER_DETAILS.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  // NASA 服务端代理实时库
  const [nasaTopic, setNasaTopic] = useState<"webb" | "mars" | "earth" | "galaxy">("webb");
  const [nasaPage, setNasaPage] = useState(0);
  const [nasaItems, setNasaItems] = useState<NasaItem[]>([]);
  const [nasaSource, setNasaSource] = useState<"loading" | "live" | "cache" | "fallback">("loading");

  const fetchNasa = useCallback(async (topic: string, page: number) => {
    setNasaSource("loading");
    try {
      const res = await fetch(`/api/nasa?topic=${encodeURIComponent(topic)}&page=${page}`, { cache: "no-store" });
      if (!res.ok) throw new Error("http");
      const data = (await res.json()) as { items: NasaItem[]; source: "live" | "cache" | "fallback" };
      setNasaItems(data.items || []);
      setNasaSource(data.source || "fallback");
    } catch {
      setNasaSource("fallback");
    }
  }, []);

  useEffect(() => {
    void fetchNasa(nasaTopic, nasaPage);
  }, [fetchNasa, nasaTopic, nasaPage]);

  // AI 模型库状态（动态来自服务端数据库）
  const [models, setModels] = useState<AIModel[]>(initialModels);
  const [scene, setScene] = useState<"all" | "research" | "general" | "coding">("all");
  const favIds = new Set(favorites.map((f) => f.id));

  const visibleModels = scene === "all" ? models : models.filter((m) => m.category === scene);

  const handleLikeModel = async (id: string) => {
    const res = await toggleLike("model", id);
    if (!res) return;
    setModels((prev) => prev.map((m) => (m.id === id ? { ...m, likesCount: res.count } : m)));
  };

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 py-7">
      {/* 指挥台 Hero */}
      <section id="hero-section" className="uq-hero mb-6 px-7 pt-9 pb-7 sm:px-9">
        <BorderBeam />
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/30 bg-[#2dd4bf]/[0.09] px-3 py-1 font-mono text-xs tracking-wider text-[#2dd4bf]">
          <span className="live-pulse h-[7px] w-[7px] rounded-full bg-[#2dd4bf]" aria-hidden="true" />
          <span>
            SECTOR 04 · FULLSTACK · {storageMode === "supabase" ? "SUPABASE CLOUD" : "LOCAL SERVER DB"}
          </span>
        </div>

        <BlurText
          text="仰望深空，对话智能"
          className="mb-3 text-[clamp(26px,3.6vw,40px)] font-bold leading-tight tracking-tight text-[#f5f7fb]"
        />

        <p className="mb-5 max-w-[740px] text-[15px] leading-7 text-[#98a6be]">
          全面升级为 Next.js 16 + React 19 + Supabase 全栈动态科普平台：服务端代理实时 NASA/ISS 遥测、后端流式 AI 对比对话、云端收藏夹拖拽排序、点赞热度榜与动态内容管理后台一应俱全。
        </p>

        <div className="mb-7 flex flex-wrap items-center gap-3">
          <LiquidGlassPill onClick={() => router.push("/lab")}>
            <span className="text-sm font-bold text-[#f5f7fb]">进入科学展厅 →</span>
          </LiquidGlassPill>
          <Link
            href="/chronicle#radar-section"
            className="inline-flex items-center rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.05] px-4 py-2 text-[13px] font-bold text-[#d8e0ee] no-underline transition-colors hover:border-[#8ab4ff]/45 hover:bg-[#8ab4ff]/15 hover:text-white"
          >
            查看 ISS 实时雷达
          </Link>
          <Link
            href="/community"
            className="inline-flex items-center rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.05] px-4 py-2 text-[13px] font-bold text-[#d8e0ee] no-underline transition-colors hover:border-[#8ab4ff]/45 hover:bg-[#8ab4ff]/15 hover:text-white"
          >
            观测社区热度榜
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-[#8ab4ff]/14 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[14px] border border-white/[0.07] bg-[#070a0f]/60 px-3.5 py-3">
            <span className="mb-1 block text-xs text-[#8696b0]">旅行者 1 号估算距地</span>
            <strong className="font-mono text-[15px] text-[#2dd4bf]">
              <MotionNumber value={voyagerKm} suffix=" km" />
            </strong>
          </div>
          <div className="rounded-[14px] border border-white/[0.07] bg-[#070a0f]/60 px-3.5 py-3">
            <span className="mb-1 block text-xs text-[#8696b0]">天宫空间站轨道速度</span>
            <strong className="font-mono text-[15px] text-[#8ab4ff]">7.66 km/s</strong>
          </div>
          <div className="rounded-[14px] border border-white/[0.07] bg-[#070a0f]/60 px-3.5 py-3">
            <span className="mb-1 block text-xs text-[#8696b0]">韦伯望远镜 L2 驻留</span>
            <strong className="font-mono text-[15px] text-[#f5f7fb]">1,500,000 km</strong>
          </div>
          <div className="rounded-[14px] border border-white/[0.07] bg-[#070a0f]/60 px-3.5 py-3">
            <span className="mb-1 block text-xs text-[#8696b0]">协调世界时（UTC）</span>
            <strong className="inline-flex items-baseline gap-0.5 font-mono text-[15px] text-[#f5f7fb]">
              <MotionNumber value={utcTime.h} format={{ minimumIntegerDigits: 2 }} />
              <span>:</span>
              <MotionNumber value={utcTime.m} format={{ minimumIntegerDigits: 2 }} />
              <span>:</span>
              <MotionNumber value={utcTime.s} format={{ minimumIntegerDigits: 2 }} />
              <span className="ml-1 text-xs text-[#8696b0]">UTC</span>
            </strong>
          </div>
        </div>
      </section>

      {/* 焦点轮播 */}
      <section
        id="banner"
        className="relative mb-6 h-[290px] w-full overflow-hidden rounded-[24px] border border-[#8ab4ff]/15 bg-[#090d14] shadow-[0_16px_40px_rgba(0,0,0,0.45)] sm:h-[360px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={slideIdx}
            initial={{ opacity: 0.2, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            role="button"
            tabIndex={0}
            onClick={() => openLightbox(BANNER_DETAILS, slideIdx)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openLightbox(BANNER_DETAILS, slideIdx);
              }
            }}
            className="absolute inset-0 cursor-pointer"
          >
            <img
              src={BANNER_DETAILS[slideIdx].src}
              alt={BANNER_DETAILS[slideIdx].alt || BANNER_DETAILS[slideIdx].title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#070a0f]/92 via-[#070a0f]/48 to-transparent px-7 pt-14 pb-12 sm:px-8">
              <h2 className="mb-1.5 text-xl font-bold text-white sm:text-2xl">{BANNER_DETAILS[slideIdx].title}</h2>
              <p className="max-w-[740px] text-[13.5px] text-white/88">{BANNER_DETAILS[slideIdx].desc.slice(0, 88)}…</p>
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          aria-label="上一张"
          onClick={() => setSlideIdx((i) => (i - 1 + BANNER_DETAILS.length) % BANNER_DETAILS.length)}
          className="absolute left-3.5 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-[#070a0f]/50 text-white hover:bg-[#070a0f]/80"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="下一张"
          onClick={() => setSlideIdx((i) => (i + 1) % BANNER_DETAILS.length)}
          className="absolute right-3.5 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-[#070a0f]/50 text-white hover:bg-[#070a0f]/80"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {BANNER_DETAILS.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 张`}
              onClick={() => setSlideIdx(i)}
              className={`h-2.5 cursor-pointer rounded-full transition-all ${
                i === slideIdx ? "w-7 bg-white" : "w-2.5 bg-white/45 hover:bg-white/75"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="absolute right-4 bottom-3.5 z-10 inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-[#070a0f]/75 px-3 py-1 text-xs font-bold text-white/90 hover:bg-[#070a0f]"
        >
          {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          {paused ? "继续轮播" : "暂停轮播"}
        </button>
      </section>

      {/* 深空与航天精选（12 列 Bento Grid） */}
      <section id="space-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#f5f7fb]">深空与航天精选</h2>
            <p className="text-[13px] text-[#98a6be]">静态高清观测、洁净室 GIF 延时与 SVG 轨道模型三种形态并置展示</p>
          </div>
          <Link
            href="/lab#gallery-section"
            className="rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.05] px-4 py-1.5 text-[13px] font-bold text-[#d8e0ee] no-underline hover:bg-[#8ab4ff]/15"
          >
            浏览全部科学影像 →
          </Link>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-7">
            <SpotlightCard
              role="button"
              tabIndex={0}
              onClick={() => openLightbox([SPACE_HERO_DETAIL], 0)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox([SPACE_HERO_DETAIL], 0);
                }
              }}
              className="flex h-full cursor-pointer flex-col rounded-[20px] border border-white/[0.09] bg-[#151c29] transition-all hover:-translate-y-0.5 hover:border-[#8ab4ff]/35"
            >
              <div className="h-[290px] w-full overflow-hidden bg-[#090d14]">
                <img
                  src="/assets/home/韦伯空间望远镜.jpg"
                  alt="詹姆斯·韦伯空间望远镜"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="mb-2 inline-block self-start rounded-full border border-[#58a6ff]/25 bg-[#58a6ff]/10 px-2.5 py-0.5 text-xs font-bold text-[#8ab4ff]">
                  深空观测 · JWST · 点击放大
                </span>
                <h3 className="mb-1.5 text-lg font-bold text-[#f5f7fb]">韦伯空间望远镜</h3>
                <p className="text-[13.5px] leading-6 text-[#98a6be]">
                  18 片镀金铍金属六边形主镜在日地拉格朗日 L2 点（距地约 150 万公里）展开，依靠 5 层网球场大小的遮阳板隔绝太阳热辐射，捕捉来自宇宙诞生后仅数亿年的红外微光。
                </p>
              </div>
            </SpotlightCard>
          </div>

          <div className="col-span-12 flex flex-col gap-4 sm:grid sm:grid-cols-2 lg:col-span-5 lg:flex lg:flex-col">
            <SpotlightCard className="flex flex-1 flex-col rounded-[20px] border border-white/[0.09] bg-[#151c29]">
              <div className="h-[130px] w-full overflow-hidden bg-[#090d14]">
                <img src="/assets/home/韦伯主镜展开延时.gif" alt="韦伯主镜展开延时" className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <span className="mb-1.5 inline-block rounded-full border border-[#2dd4bf]/25 bg-[#2dd4bf]/10 px-2.5 py-0.5 text-xs font-bold text-[#2dd4bf]">
                  JWST 洁净室延时
                </span>
                <h3 className="text-base font-bold text-[#f5f7fb]">韦伯主镜展开测试</h3>
                <p className="mt-1 text-[13px] text-[#98a6be]">地面总装洁净室内主镜侧翼展开与精密微调连续实拍。</p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-1 flex-col rounded-[20px] border border-white/[0.09] bg-[#151c29]">
              <div className="h-[130px] w-full overflow-hidden bg-[#090d14]">
                <img src="/assets/home/动态自转地球.svg" alt="SVG 动态自转地球与环绕卫星" className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <span className="mb-1.5 inline-block rounded-full border border-[#58a6ff]/25 bg-[#58a6ff]/10 px-2.5 py-0.5 text-xs font-bold text-[#8ab4ff]">
                  SVG 矢量轨道模型
                </span>
                <h3 className="text-base font-bold text-[#f5f7fb]">地球自转与卫星轨道</h3>
                <p className="mt-1 text-[13px] text-[#98a6be]">平均半径 6,371 km、自转周期 23h56m，任意缩放清晰无锯齿。</p>
              </div>
            </SpotlightCard>
          </div>

          <Link
            href="/chronicle"
            className="col-span-12 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#2dd4bf]/25 bg-gradient-to-r from-[#142036]/90 to-[#0e222a]/90 p-6 no-underline transition-all hover:-translate-y-0.5 hover:border-[#2dd4bf]/50"
          >
            <div>
              <span className="mb-2 inline-block rounded-full border border-[#2dd4bf]/25 bg-[#2dd4bf]/10 px-2.5 py-0.5 text-xs font-bold text-[#2dd4bf]">
                跨学科专题 · 1950 — 2026
              </span>
              <h3 className="text-lg font-bold text-[#f5f7fb]">当 AI 遇见深空：从图灵测试到自主巡天智能体</h3>
              <p className="mt-1 max-w-[700px] text-[13.5px] text-[#98a6be]">
                打开双轨演进时间轴与服务端代理的 ISS 实时轨道雷达，了解深度学习如何协助深空红外观测与射电暴筛查。
              </p>
            </div>
            <span className="rounded-full bg-[#f5f7fb] px-5 py-2.5 text-sm font-bold text-[#070a0f]">
              打开深空编年史 →
            </span>
          </Link>
        </div>
      </section>

      {/* NASA 深空影像实时库（经 Next.js /api/nasa 服务端缓存代理） */}
      <section id="nasa-live-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#f5f7fb]">NASA 深空影像实时库</h2>
            <p className="text-[13px] text-[#98a6be]">经后端 /api/nasa 缓存代理同步（10 分钟服务端缓存 + 离线高清兜底）</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
                nasaSource === "fallback"
                  ? "border-[#f5b971]/35 bg-[#f5b971]/10 text-[#f5b971]"
                  : "border-[#2dd4bf]/30 bg-[#2dd4bf]/10 text-[#2dd4bf]"
              }`}
            >
              <span
                className={`live-pulse h-1.5 w-1.5 rounded-full ${
                  nasaSource === "fallback" ? "bg-[#f5b971]" : "bg-[#2dd4bf]"
                }`}
              />
              {nasaSource === "loading"
                ? "正在经后端同步 NASA…"
                : nasaSource === "live"
                  ? "LIVE · 服务端直连成功"
                  : nasaSource === "cache"
                    ? "CACHE · 服务端缓存命中"
                    : "LOCAL · 离线精选兜底"}
            </span>
            <button
              type="button"
              onClick={() => setNasaPage((p) => (p + 1) % 6)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.05] px-3.5 py-1.5 text-xs font-bold text-[#d8e0ee] hover:bg-[#8ab4ff]/15"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              换一批
            </button>
          </div>
        </div>

        <div className="mb-5">
          <SpringTabs
            layoutId="nasa-topic-tabs"
            options={NASA_TOPICS}
            value={nasaTopic}
            onChange={(key) => {
              setNasaTopic(key);
              setNasaPage(0);
            }}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {nasaSource === "loading"
            ? [0, 1, 2].map((i) => <div key={i} className="skeleton-shimmer h-[290px] rounded-[20px] border border-white/[0.08]" />)
            : nasaItems.map((it, idx) => {
                const isFav = favIds.has(it.id);
                return (
                  <SpotlightCard
                    key={it.id}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      openLightbox(
                        nasaItems.map((n) => ({
                          src: n.src,
                          title: n.title,
                          tag: n.tag,
                          desc: n.desc,
                          credit: n.credit,
                        })),
                        idx
                      )
                    }
                    className="flex cursor-pointer flex-col rounded-[20px] border border-white/[0.09] bg-[#151c29] transition-all hover:-translate-y-0.5 hover:border-[#8ab4ff]/35"
                  >
                    <div className="h-[170px] w-full overflow-hidden bg-[#090d14]">
                      <img
                        src={it.src}
                        alt={it.title}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.dataset.fallback) {
                            target.dataset.fallback = "1";
                            target.src = "/assets/home/鹰星云创生之柱.jpg";
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <span className="mb-2 inline-block self-start rounded-full border border-[#2dd4bf]/25 bg-[#2dd4bf]/10 px-2.5 py-0.5 text-xs font-bold text-[#2dd4bf]">
                        {it.tag}
                      </span>
                      <h3 className="mb-1.5 line-clamp-1 text-[16px] font-bold text-[#f5f7fb]">{it.title}</h3>
                      <p className="flex-1 text-[13px] leading-6 text-[#98a6be]">
                        {it.desc.length > 68 ? `${it.desc.slice(0, 68)}…` : it.desc}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2.5">
                        <span className="font-mono text-xs text-[#8696b0]">{it.date || "ARCHIVE"}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void toggleFavorite({
                              id: it.id,
                              type: "NASA 影像",
                              title: it.title,
                              subtitle: it.tag,
                              img: it.src,
                              isIcon: false,
                              href: "/#nasa-live-section",
                            });
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors ${
                            isFav
                              ? "border-[#f6c453]/40 bg-[#f6c453]/12 text-[#f6c453]"
                              : "border-white/14 bg-white/[0.05] text-[#98a6be] hover:text-white"
                          }`}
                        >
                          <Star className={`h-3 w-3 ${isFav ? "fill-[#f6c453]" : ""}`} />
                          {isFav ? "已收藏" : "收藏"}
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
        </div>
      </section>

      {/* 前沿人工智能代表 3×3 动态矩阵（保持第二排 DeepSeek / 讯飞星火 / 豆包） */}
      <section id="ai-section" className="uq-panel p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#f5f7fb]">前沿人工智能代表</h2>
            <p className="text-[13px] text-[#98a6be]">由数据库实时驱动，支持场景弹簧筛选、实时点赞热度与跨设备云端收藏</p>
          </div>
          <Link
            href="/models"
            className="rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.05] px-4 py-1.5 text-[13px] font-bold text-[#d8e0ee] no-underline hover:bg-[#8ab4ff]/15"
          >
            六维能力雷达对比 →
          </Link>
        </div>

        <div className="mb-5">
          <SpringTabs layoutId="ai-scene-tabs" options={AI_SCENES} value={scene} onChange={setScene} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleModels.map((m) => {
              const favId = `ai-${m.id}`;
              const isFav = favIds.has(favId);
              const isLiked = likedKeys.has(`model:${m.id}`);
              const iconExtra =
                m.iconClass === "is-invert"
                  ? "ai-icon-invert"
                  : m.iconClass === "is-bright"
                    ? "ai-icon-bright"
                    : m.iconClass === "is-round"
                      ? "ai-icon-round"
                      : "";
              return (
                <SpotlightCard
                  key={m.id}
                  layout
                  className={`ai-theme-${m.themeKey} flex flex-col rounded-[20px] border p-5 transition-colors hover:border-[#8ab4ff]/45`}
                >
                  <div className="mb-3.5 flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-white/10 bg-white/[0.06]">
                      <img src={m.icon} alt={`${m.name} 图标`} className={`h-[26px] w-[26px] object-contain ${iconExtra}`} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-bold leading-snug text-[#f5f7fb]">{m.name}</h3>
                      <span className="block truncate text-xs text-[#8f9bb3]">{m.vendor}</span>
                    </div>
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto shrink-0 rounded-full border border-white/15 px-2.5 py-1 text-xs text-[#98a6be] no-underline hover:bg-white/10 hover:text-white"
                    >
                      官网 ↗
                    </a>
                  </div>

                  <p className="mb-4 flex-1 text-[13.5px] leading-[1.68] text-[#aeb8cc]">{m.description}</p>

                  <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-3">
                    {m.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-xs text-[#d4dce8]"
                      >
                        {tag}
                      </span>
                    ))}
                    <div className="ml-auto flex items-center gap-1.5">
                      <AnimatedLikeButton
                        liked={isLiked}
                        count={m.likesCount}
                        onToggle={() => void handleLikeModel(m.id)}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void toggleFavorite({
                            id: favId,
                            type: "AI 模型",
                            title: m.name,
                            subtitle: `${m.vendor} · ${m.tags[0] || "大模型"}`,
                            img: m.icon,
                            isIcon: true,
                            href: "/models",
                          })
                        }
                        aria-pressed={isFav}
                        className={`inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors ${
                          isFav
                            ? "border-[#f6c453]/40 bg-[#f6c453]/12 text-[#f6c453]"
                            : "border-white/14 bg-white/[0.05] text-[#98a6be] hover:text-white"
                        }`}
                      >
                        <Star className={`h-3 w-3 ${isFav ? "fill-[#f6c453]" : ""}`} />
                        {isFav ? "已收藏" : "收藏"}
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/models"
            className="inline-flex items-center rounded-full bg-[#f5f7fb] px-6 py-2.5 text-sm font-bold text-[#070a0f] no-underline transition-colors hover:bg-white"
          >
            进入 AI 选型台 · 六维雷达与服务端流式对话 →
          </Link>
        </div>
      </section>

      <BookmarkNav
        title="探索大厅"
        items={[
          { href: "#hero-section", label: "指挥总览" },
          { href: "#banner", label: "焦点轮播" },
          { href: "#space-section", label: "深空精选" },
          { href: "#nasa-live-section", label: "NASA 实时库" },
          { href: "#ai-section", label: "前沿 AI 代表" },
          { href: "#site-footer", label: "底部导航" },
        ]}
        extraLinks={[
          { href: "/lab", label: "科学展厅 →" },
          { href: "/chronicle", label: "深空编年史 →" },
          { href: "/models", label: "AI 选型台 →" },
          { href: "/community", label: "观测社区 →" },
          { href: "#", label: "回到顶部 ↑" },
        ]}
      />
    </main>
  );
}
