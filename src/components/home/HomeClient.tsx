"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, RefreshCw, Star } from "lucide-react";
import {
  BANNER_DETAILS,
  NASA_FALLBACK_BY_TOPIC,
  SPACE_HERO_DETAIL,
  SPACE_SECONDARY_DETAILS,
  type AIModel,
  type NasaItem,
} from "@/lib/seed-data";
import { useApp } from "@/components/providers/AppProvider";
import { BlurText } from "@/components/motion/BlurText";
import { BorderBeam } from "@/components/motion/BorderBeam";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { AnimatedLikeButton } from "@/components/motion/AnimatedLikeButton";
import { LiquidGlassPill } from "@/components/motion/LiquidGlassPill";
import { BookmarkNav } from "@/components/layout/BookmarkNav";
import { ModelDetailModal } from "@/components/models/ModelDetailModal";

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

function formatUtc(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`;
}

export function HomeClient({ initialModels, storageMode: _storageMode }: { initialModels: AIModel[]; storageMode: string }) {
  const router = useRouter();
  const { favorites, likedKeys, toggleFavorite, toggleLike, openLightbox } = useApp();

  // 实时深空遥测（基准：2026-11-18 旅行者 1 号突破 1 光日 = 25,902,068,371 km）
  // 直接渲染等宽 tabular-nums 文本，避免每秒滚动跳字产生的残影重叠
  const [voyagerKmText, setVoyagerKmText] = useState("25,960,000,000 km");
  const [utcText, setUtcText] = useState("--:--:-- UTC");
  useEffect(() => {
    const epochRef = Date.UTC(2026, 10, 18, 0, 0, 0);
    const update = () => {
      const now = new Date();
      const secSince = Math.max(0, (now.getTime() - epochRef) / 1000);
      const km = Math.floor(25902068371 + secSince * 16.99);
      setVoyagerKmText(`${km.toLocaleString("en-US")} km`);
      setUtcText(formatUtc(now));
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
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % BANNER_DETAILS.length), 5000);
    return () => clearInterval(t);
  }, [paused]);

  // NASA 服务端代理实时库（中文导览 + 分主题独立兜底）
  const [nasaTopic, setNasaTopic] = useState<"webb" | "mars" | "earth" | "galaxy">("webb");
  const [nasaPage, setNasaPage] = useState(0);
  const [nasaItems, setNasaItems] = useState<NasaItem[]>([]);
  const [nasaSource, setNasaSource] = useState<"loading" | "live" | "cache" | "fallback">("loading");

  const fetchNasa = useCallback(async (topic: "webb" | "mars" | "earth" | "galaxy", page: number) => {
    setNasaSource("loading");
    try {
      const res = await fetch(`/api/nasa?topic=${encodeURIComponent(topic)}&page=${page}`, { cache: "no-store" });
      if (!res.ok) throw new Error("http");
      const data = (await res.json()) as { items: NasaItem[]; source: "live" | "cache" | "fallback" };
      setNasaItems(data.items?.length ? data.items : NASA_FALLBACK_BY_TOPIC[topic]);
      setNasaSource(data.source || "fallback");
    } catch {
      setNasaItems(NASA_FALLBACK_BY_TOPIC[topic]);
      setNasaSource("fallback");
    }
  }, []);

  useEffect(() => {
    void fetchNasa(nasaTopic, nasaPage);
  }, [fetchNasa, nasaTopic, nasaPage]);

  // AI 模型库状态（保持第二排 DeepSeek / 讯飞星火 / 豆包）
  const [models, setModels] = useState<AIModel[]>(initialModels);
  const [scene, setScene] = useState<"all" | "research" | "general" | "coding">("all");
  const [activeModel, setActiveModel] = useState<AIModel | null>(null);
  const favIds = new Set(favorites.map((f) => f.id));

  const visibleModels = scene === "all" ? models : models.filter((m) => m.category === scene);

  const handleLikeModel = async (id: string) => {
    const res = await toggleLike("model", id);
    if (!res) return;
    setModels((prev) => prev.map((m) => (m.id === id ? { ...m, likesCount: res.count } : m)));
  };

  const fallbackPool = NASA_FALLBACK_BY_TOPIC[nasaTopic];

  return (
    <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-5 sm:py-7">
      {/* 暗房镀金黑 Hero 指挥台 */}
      <section id="hero-section" className="uq-hero mb-6 px-6 pt-8 pb-6 sm:px-10 sm:pt-10 sm:pb-8">
        <BorderBeam />
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e8c589]/25 bg-[#e8c589]/[0.08] px-3 py-1 font-mono text-[11px] tracking-wider text-[#e8c589]">
          <span className="live-pulse h-[6px] w-[6px] rounded-full bg-[#34d399]" aria-hidden="true" />
          <span>DEEP SPACE × FRONTIER AI</span>
        </div>

        <BlurText
          text="仰望深空，对话智能"
          className="mb-3 text-[clamp(28px,4vw,44px)] font-semibold leading-tight tracking-tight text-[#f5f5f7]"
        />

        <p className="mb-6 max-w-[680px] text-[15px] leading-7 text-[#9a9aa3]">
          一边是距地百亿公里的星云与空间站，一边是正在改变日常工作的大模型。挑张喜欢的影像点开细看，或者亲手测一次火星通信延迟。
        </p>

        <div className="mb-8 flex flex-wrap items-center gap-3">
          <LiquidGlassPill onClick={() => router.push("/lab")}>进入科学展厅 →</LiquidGlassPill>
          <Link
            href="/chronicle#radar-section"
            className="inline-flex h-[42px] items-center rounded-full border border-white/14 bg-white/[0.04] px-5 text-[13.5px] font-medium text-[#d2d2d7] no-underline transition-colors hover:border-[#e8c589]/35 hover:text-white"
          >
            ISS 实时轨道雷达
          </Link>
          <Link
            href="/models"
            className="inline-flex h-[42px] items-center rounded-full border border-white/14 bg-white/[0.04] px-5 text-[13.5px] font-medium text-[#d2d2d7] no-underline transition-colors hover:border-[#e8c589]/35 hover:text-white"
          >
            AI 规格选型台
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[14px] border border-white/[0.07] bg-black/55 px-4 py-3">
            <span className="mb-1 block text-xs text-[#787882]">旅行者 1 号估算距地</span>
            <strong className="font-mono text-[15px] font-semibold tabular-nums text-[#e8c589]">{voyagerKmText}</strong>
          </div>
          <div className="rounded-[14px] border border-white/[0.07] bg-black/55 px-4 py-3">
            <span className="mb-1 block text-xs text-[#787882]">天宫空间站轨道速度</span>
            <strong className="font-mono text-[15px] font-semibold tabular-nums text-[#7ab3ff]">7.66 km/s</strong>
          </div>
          <div className="rounded-[14px] border border-white/[0.07] bg-black/55 px-4 py-3">
            <span className="mb-1 block text-xs text-[#787882]">韦伯望远镜 L2 驻留</span>
            <strong className="font-mono text-[15px] font-semibold tabular-nums text-[#f5f5f7]">1,500,000 km</strong>
          </div>
          <div className="rounded-[14px] border border-white/[0.07] bg-black/55 px-4 py-3">
            <span className="mb-1 block text-xs text-[#787882]">协调世界时（UTC）</span>
            <strong className="font-mono text-[15px] font-semibold tabular-nums text-[#f5f5f7]">{utcText}</strong>
          </div>
        </div>
      </section>

      {/* 焦点轮播（修复灯箱点击与暂停键遮挡） */}
      <section
        id="banner"
        className="relative mb-6 h-[290px] w-full overflow-hidden rounded-[22px] border border-white/10 bg-[#070709] sm:h-[380px]"
      >
        <AnimatePresence mode="wait">
          <motion.button
            key={slideIdx}
            type="button"
            initial={{ opacity: 0.25, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => openLightbox(BANNER_DETAILS, slideIdx)}
            aria-label={`查看大图：${BANNER_DETAILS[slideIdx].title}`}
            className="absolute inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0 text-left"
          >
            <img
              src={BANNER_DETAILS[slideIdx].src}
              alt={BANNER_DETAILS[slideIdx].alt || BANNER_DETAILS[slideIdx].title}
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/86 via-black/22 to-black/10" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 px-6 pt-10 pb-11 sm:px-9">
              <span className="mb-2 inline-block rounded-full border border-[#e8c589]/35 bg-black/55 px-2.5 py-0.5 text-[11px] font-medium text-[#e8c589]">
                {BANNER_DETAILS[slideIdx].tag}
              </span>
              <h2 className="mb-1 text-xl font-semibold text-[#f5f5f7] sm:text-2xl">
                {BANNER_DETAILS[slideIdx].title}
              </h2>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="max-w-[640px] text-[13.5px] leading-6 text-[#d2d2d7]">
                  {BANNER_DETAILS[slideIdx].shortCaption || BANNER_DETAILS[slideIdx].desc}
                </p>
                <span className="hidden text-xs font-medium text-[#e8c589] sm:inline">
                  阅读完整影像档案 →
                </span>
              </div>
            </div>
          </motion.button>
        </AnimatePresence>

        {/* 左上角状态与暂停键（完全避开右下角书签按钮） */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPaused((p) => !p);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-xs font-medium text-[#f5f5f7] backdrop-blur-sm hover:bg-black/85"
          >
            {paused ? <Play className="h-3 w-3 text-[#e8c589]" /> : <Pause className="h-3 w-3 text-[#e8c589]" />}
            {paused ? "继续轮播" : "暂停"}
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openLightbox(BANNER_DETAILS, slideIdx);
          }}
          className="absolute top-4 right-4 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-xs font-medium text-[#f5f5f7] backdrop-blur-sm hover:border-[#e8c589]/45 hover:text-[#e8c589]"
        >
          <Maximize2 className="h-3 w-3" />
          查看大图
        </button>

        <button
          type="button"
          aria-label="上一张"
          onClick={(e) => {
            e.stopPropagation();
            setSlideIdx((i) => (i - 1 + BANNER_DETAILS.length) % BANNER_DETAILS.length);
          }}
          className="absolute left-3.5 top-[34%] z-10 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 text-white hover:bg-black/85 sm:top-1/2"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label="下一张"
          onClick={(e) => {
            e.stopPropagation();
            setSlideIdx((i) => (i + 1) % BANNER_DETAILS.length);
          }}
          className="absolute right-3.5 top-[34%] z-10 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/55 text-white hover:bg-black/85 sm:top-1/2"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {BANNER_DETAILS.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`第 ${i + 1} 张`}
              onClick={(e) => {
                e.stopPropagation();
                setSlideIdx(i);
              }}
              className={`h-2 cursor-pointer rounded-full transition-all ${
                i === slideIdx ? "w-7 bg-[#e8c589]" : "w-2 bg-white/40 hover:bg-white/75"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 深空与航天精选（12 列 Bento Grid） */}
      <section id="space-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">深空与航天精选</h2>
          <Link
            href="/lab#gallery-section"
            className="rounded-full border border-white/14 bg-white/[0.04] px-4 py-1.5 text-[13px] font-medium text-[#d2d2d7] no-underline hover:border-[#e8c589]/35 hover:text-[#e8c589]"
          >
            浏览全部科学影像 →
          </Link>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-7">
            <SpotlightCard
              role="button"
              tabIndex={0}
              onClick={() => openLightbox([SPACE_HERO_DETAIL, ...SPACE_SECONDARY_DETAILS], 0)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox([SPACE_HERO_DETAIL, ...SPACE_SECONDARY_DETAILS], 0);
                }
              }}
              className="flex h-full cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] transition-colors hover:border-[#e8c589]/35"
            >
              <div className="h-[290px] w-full overflow-hidden bg-black">
                <img
                  src="/assets/home/韦伯空间望远镜.jpg"
                  alt="詹姆斯·韦伯空间望远镜"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="mb-2 inline-block self-start rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2.5 py-0.5 text-xs font-medium text-[#e8c589]">
                  JWST · 空间望远镜 · 查看档案
                </span>
                <h3 className="mb-1.5 text-lg font-semibold text-[#f5f5f7]">韦伯空间望远镜</h3>
                <p className="text-[13.5px] leading-6 text-[#9a9aa3]">
                  18 片镀金铍金属六边形主镜在日地 L2 点展开，借助极低温红外载荷穿透尘埃观测宇宙早期星系与系外行星大气。
                </p>
              </div>
            </SpotlightCard>
          </div>

          <div className="col-span-12 flex flex-col gap-4 sm:grid sm:grid-cols-2 lg:col-span-5 lg:flex lg:flex-col">
            <SpotlightCard
              role="button"
              tabIndex={0}
              onClick={() => openLightbox([SPACE_HERO_DETAIL, ...SPACE_SECONDARY_DETAILS], 1)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox([SPACE_HERO_DETAIL, ...SPACE_SECONDARY_DETAILS], 1);
                }
              }}
              className="flex flex-1 cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] transition-colors hover:border-[#e8c589]/35"
            >
              <div className="h-[130px] w-full overflow-hidden bg-black">
                <img src="/assets/home/韦伯主镜展开延时.gif" alt="韦伯主镜展开延时" className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <span className="mb-1.5 inline-block rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2.5 py-0.5 text-xs font-medium text-[#e8c589]">
                  JWST · 工程实拍
                </span>
                <h3 className="text-base font-semibold text-[#f5f5f7]">韦伯主镜展开测试</h3>
                <p className="mt-1 text-[13px] text-[#9a9aa3]">地面无尘洁净室内主镜侧翼展开与微调连续实拍。</p>
              </div>
            </SpotlightCard>

            <SpotlightCard
              role="button"
              tabIndex={0}
              onClick={() => openLightbox([SPACE_HERO_DETAIL, ...SPACE_SECONDARY_DETAILS], 2)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLightbox([SPACE_HERO_DETAIL, ...SPACE_SECONDARY_DETAILS], 2);
                }
              }}
              className="flex flex-1 cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] transition-colors hover:border-[#e8c589]/35"
            >
              <div className="h-[130px] w-full overflow-hidden bg-black">
                <img src="/assets/home/动态自转地球.svg" alt="SVG 动态自转地球与环绕卫星" className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <span className="mb-1.5 inline-block rounded-full border border-[#7ab3ff]/25 bg-[#7ab3ff]/10 px-2.5 py-0.5 text-xs font-medium text-[#7ab3ff]">
                  轨道示意图 · SVG 矢量
                </span>
                <h3 className="text-base font-semibold text-[#f5f5f7]">地球自转与卫星轨道</h3>
                <p className="mt-1 text-[13px] text-[#9a9aa3]">平均半径 6,371 km、恒星日 23h56m，任意缩放清晰。</p>
              </div>
            </SpotlightCard>
          </div>

          <Link
            href="/chronicle"
            className="col-span-12 flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#e8c589]/22 bg-[#141310] p-6 no-underline transition-colors hover:border-[#e8c589]/45"
          >
            <div>
              <span className="mb-2 inline-block rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2.5 py-0.5 text-xs font-medium text-[#e8c589]">
                跨学科专题 · 1950 — 2026
              </span>
              <h3 className="text-lg font-semibold text-[#f5f5f7]">当 AI 遇见深空：从图灵测试到自主巡天</h3>
              <p className="mt-1 max-w-[700px] text-[13.5px] text-[#9a9aa3]">
                查看带世界地图的 ISS 实时轨道雷达，读读中国天眼 FAST、毅力号 AutoNav 与韦伯光谱背后的真实故事。
              </p>
            </div>
            <span className="rounded-full bg-[#e8c589] px-5 py-2.5 text-sm font-semibold text-[#09090b]">
              打开深空编年史 →
            </span>
          </Link>
        </div>
      </section>

      {/* NASA 深空影像实时库（中文导览 + 分主题独立回退图） */}
      <section id="nasa-live-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">NASA 深空影像实时库</h2>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
                nasaSource === "fallback"
                  ? "border-[#e8c589]/30 bg-[#e8c589]/10 text-[#e8c589]"
                  : "border-[#34d399]/30 bg-[#34d399]/10 text-[#34d399]"
              }`}
            >
              <span
                className={`live-pulse h-1.5 w-1.5 rounded-full ${
                  nasaSource === "fallback" ? "bg-[#e8c589]" : "bg-[#34d399]"
                }`}
              />
              {nasaSource === "loading"
                ? "正在同步…"
                : nasaSource === "live" || nasaSource === "cache"
                  ? "LIVE · NASA 实时归档"
                  : "精选中文馆藏"}
            </span>
            <button
              type="button"
              onClick={() => setNasaPage((p) => (p + 1) % 6)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#d2d2d7] hover:border-[#e8c589]/35 hover:text-[#e8c589]"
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
            ? [0, 1, 2].map((i) => (
                <div key={i} className="skeleton-shimmer h-[290px] rounded-[18px] border border-white/[0.08]" />
              ))
            : nasaItems.map((it, idx) => {
                const isFav = favIds.has(it.id);
                const distinctFallbackSrc = fallbackPool[idx % fallbackPool.length]?.src || "/assets/home/鹰星云创生之柱.jpg";
                return (
                  <SpotlightCard
                    key={it.id}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      openLightbox(
                        nasaItems.map((n, nIdx) => ({
                          src: n.src,
                          fallbackSrc: fallbackPool[nIdx % fallbackPool.length]?.src || "/assets/home/鹰星云创生之柱.jpg",
                          title: n.title,
                          tag: n.tag,
                          desc: n.desc,
                          scienceNote: n.scienceNote,
                          mission: n.mission,
                          location: n.location,
                          date: n.date,
                          rawEnTitle: n.rawEnTitle,
                          rawEnDesc: n.rawEnDesc,
                          credit: n.credit,
                        })),
                        idx
                      )
                    }
                    className="flex cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] transition-colors hover:border-[#e8c589]/35"
                  >
                    <div className="h-[175px] w-full overflow-hidden bg-black">
                      <img
                        src={it.src}
                        alt={it.title}
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (!target.dataset.fallback) {
                            target.dataset.fallback = "1";
                            target.src = distinctFallbackSrc;
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <span className="mb-2 inline-block self-start rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#e8c589]">
                        {it.tag}
                      </span>
                      <h3 className="mb-1.5 line-clamp-1 text-[15.5px] font-semibold text-[#f5f5f7]">{it.title}</h3>
                      <p className="flex-1 text-[13px] leading-6 text-[#9a9aa3]">
                        {it.desc.length > 68 ? `${it.desc.slice(0, 68)}…` : it.desc}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2.5">
                        <span className="font-mono text-xs text-[#787882]">{it.date || "ARCHIVE"}</span>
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
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                            isFav
                              ? "border-[#e8c589]/40 bg-[#e8c589]/12 text-[#e8c589]"
                              : "border-white/12 bg-white/[0.04] text-[#9a9aa3] hover:text-white"
                          }`}
                        >
                          <Star className={`h-3 w-3 ${isFav ? "fill-[#e8c589]" : ""}`} />
                          {isFav ? "已收藏" : "收藏"}
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
        </div>
      </section>

      {/* 前沿人工智能代表 3×3 统一暗房矩阵（第二排保持 DeepSeek / 讯飞星火 / 豆包，点击可打开深度档案） */}
      <section id="ai-section" className="uq-panel p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">前沿人工智能代表</h2>
          <Link
            href="/models"
            className="rounded-full border border-white/14 bg-white/[0.04] px-4 py-1.5 text-[13px] font-medium text-[#d2d2d7] no-underline hover:border-[#e8c589]/35 hover:text-[#e8c589]"
          >
            真实规格对比 →
          </Link>
        </div>

        <div className="mb-5">
          <SpringTabs layoutId="ai-scene-tabs" options={AI_SCENES} value={scene} onChange={setScene} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                role="button"
                tabIndex={0}
                onClick={() => setActiveModel(m)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveModel(m);
                  }
                }}
                className="flex cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] p-5 transition-colors hover:border-[#e8c589]/35"
              >
                <div className="mb-3.5 flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-white/10 bg-[#1a1a1f]">
                    <img src={m.icon} alt={`${m.name} 图标`} className={`h-[24px] w-[24px] object-contain ${iconExtra}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[16.5px] font-semibold leading-snug text-[#f5f5f7]">{m.name}</h3>
                    <span className="block text-xs text-[#9a9aa3]">{m.vendor}</span>
                  </div>
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0 rounded-full border border-white/12 px-2.5 py-1 text-[11.5px] text-[#9a9aa3] no-underline hover:border-[#e8c589]/35 hover:text-[#e8c589]"
                  >
                    官网 ↗
                  </a>
                </div>

                <p className="mb-4 flex-1 text-[13.5px] leading-[1.68] text-[#b4b4bd]">{m.description}</p>

                <div
                  className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  {m.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11.5px] text-[#d2d2d7]"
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
                      className={`inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                        isFav
                          ? "border-[#e8c589]/40 bg-[#e8c589]/12 text-[#e8c589]"
                          : "border-white/12 bg-white/[0.04] text-[#9a9aa3] hover:text-white"
                      }`}
                    >
                      <Star className={`h-3 w-3 ${isFav ? "fill-[#e8c589]" : ""}`} />
                      {isFav ? "已收藏" : "收藏"}
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/models"
            className="inline-flex items-center rounded-full bg-[#e8c589] px-6 py-2.5 text-sm font-semibold text-[#09090b] no-underline transition-colors hover:bg-[#f3d7a5]"
          >
            进入 AI 选型台 · 按任务速选与规格对比 →
          </Link>
        </div>
      </section>

      <ModelDetailModal model={activeModel} onClose={() => setActiveModel(null)} />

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
