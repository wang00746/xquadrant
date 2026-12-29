"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, MapPin, X } from "lucide-react";
import { FUSION_TOPICS, type ChronicleEvent, type FusionTopic, type IssState } from "@/lib/seed-data";
import { BlurText } from "@/components/motion/BlurText";
import { MotionNumber } from "@/components/motion/MotionNumber";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { BookmarkNav } from "@/components/layout/BookmarkNav";

function latLonToXY(lat: number, lon: number) {
  const x = ((lon + 180) / 360) * 720;
  const y = ((90 - lat) / 180) * 360;
  return { x: Math.max(0, Math.min(720, x)), y: Math.max(0, Math.min(360, y)) };
}

/**
 * 极简等距柱状投影世界大洲海岸线（viewBox="0 0 720 360"）
 * x = (lon + 180) * 2, y = (90 - lat) * 2
 */
const WORLD_CONTINENTS = [
  // 北美洲
  "M 34,42 L 62,36 L 106,42 L 154,38 L 194,44 L 222,60 L 236,80 L 228,96 L 204,104 L 198,118 L 188,128 L 172,138 L 168,154 L 182,162 L 194,166 L 184,172 L 168,164 L 150,150 L 136,132 L 122,120 L 116,102 L 108,82 L 94,70 L 66,64 L 38,58 Z",
  // 格陵兰
  "M 230,22 L 266,18 L 314,24 L 320,42 L 298,58 L 270,62 L 250,50 Z",
  // 南美洲
  "M 200,158 L 224,158 L 246,168 L 266,180 L 290,192 L 288,214 L 274,234 L 258,256 L 240,278 L 226,292 L 214,284 L 212,262 L 216,238 L 206,214 L 194,190 Z",
  // 欧洲
  "M 342,96 L 354,72 L 372,48 L 398,42 L 420,48 L 430,66 L 420,86 L 414,102 L 402,110 L 392,104 L 382,110 L 368,108 L 356,110 L 342,108 Z",
  // 英国与爱尔兰
  "M 342,74 L 354,70 L 356,82 L 346,86 Z",
  // 非洲
  "M 326,116 L 360,114 L 388,118 L 422,122 L 434,138 L 456,156 L 460,176 L 444,198 L 430,222 L 416,246 L 400,250 L 388,232 L 382,208 L 378,184 L 362,174 L 340,168 L 324,154 L 322,134 Z",
  // 马达加斯加
  "M 450,208 L 460,206 L 458,232 L 446,230 Z",
  // 亚洲主体
  "M 416,52 L 448,40 L 498,36 L 558,38 L 622,42 L 678,48 L 700,60 L 680,76 L 652,86 L 640,104 L 620,112 L 606,126 L 604,142 L 584,148 L 570,158 L 560,172 L 552,158 L 542,146 L 534,156 L 520,152 L 508,162 L 496,150 L 484,140 L 468,142 L 450,150 L 432,138 L 418,120 L 414,100 L 424,78 Z",
  // 日本列岛
  "M 632,96 L 644,90 L 646,104 L 634,114 Z",
  // 东南亚群岛（苏门答腊 / 爪哇 / 婆罗洲）
  "M 556,176 L 572,188 L 586,192 L 582,198 L 564,192 L 550,180 Z",
  "M 588,168 L 604,166 L 608,182 L 592,184 Z",
  // 澳大利亚
  "M 594,218 L 626,208 L 652,216 L 666,236 L 658,256 L 638,266 L 614,256 L 592,244 Z",
  // 新西兰
  "M 684,264 L 694,256 L 696,274 L 686,280 Z",
  // 南极洲
  "M 0,322 L 88,318 L 190,324 L 300,318 L 410,322 L 520,316 L 632,320 L 720,322 L 720,360 L 0,360 Z",
];

function estimateIssRegion(lat: number, lon: number): string {
  if (lat > 58) return "高纬北极边缘";
  if (lat < -58) return "南大洋 / 南极边缘";
  if (lat >= 18 && lat <= 54 && lon >= 73 && lon <= 135) return "中国及东亚上空";
  if (lat >= 30 && lat <= 50 && lon >= 135 && lon <= 150) return "日本及西太平洋上空";
  if (lat >= -10 && lat <= 24 && lon >= 95 && lon <= 135) return "东南亚及南海附近";
  if (lat >= 6 && lat <= 36 && lon >= 66 && lon <= 95) return "南亚 / 印度次大陆上空";
  if (lat >= -45 && lat <= -10 && lon >= 110 && lon <= 160) return "大洋洲 / 澳大利亚上空";
  if (lat >= 35 && lat <= 60 && lon >= -12 && lon <= 45) return "欧洲大陆上空";
  if (lat >= -36 && lat <= 35 && lon >= -18 && lon <= 52) return "非洲大陆上空";
  if (lat >= 12 && lat <= 60 && lon >= -145 && lon <= -52) return "北美洲上空";
  if (lat >= -56 && lat <= 12 && lon >= -84 && lon <= -34) return "南美洲上空";
  if (lat >= 35 && lat <= 60 && lon > 45 && lon < 135) return "欧亚大陆腹地";
  if (lat >= 12 && lat <= 38 && lon >= 32 && lon <= 66) return "中东 / 阿拉伯海附近";
  if (lon >= -70 && lon <= -10) return "大西洋上空";
  if (lon >= 45 && lon <= 110 && lat < 15) return "印度洋上空";
  return "太平洋上空";
}

export function ChronicleClient({ initialEvents }: { initialEvents: ChronicleEvent[] }) {
  const [iss, setIss] = useState<IssState | null>(null);
  const [issSource, setIssSource] = useState<"loading" | "live" | "cache" | "sim">("loading");
  const [tracking, setTracking] = useState(true);
  const [trail, setTrail] = useState<Array<{ x: number; y: number }>>([]);
  const [trackFilter, setTrackFilter] = useState<"all" | "space" | "ai">("all");
  const [activeFusion, setActiveFusion] = useState<FusionTopic | null>(null);

  useEffect(() => {
    if (!activeFusion) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveFusion(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeFusion]);

  const refOrbitD = useMemo(() => {
    let d = "";
    for (let x = 0; x <= 720; x += 12) {
      const rad = (x / 720) * Math.PI * 2;
      const lat = 51.6 * Math.sin(rad);
      const y = 180 - (lat / 90) * 180;
      d += `${x === 0 ? "M " : " L "}${x} ${y.toFixed(1)}`;
    }
    return d;
  }, []);

  const fetchIss = useCallback(async () => {
    try {
      const res = await fetch("/api/iss", { cache: "no-store" });
      if (!res.ok) throw new Error("http");
      const json = (await res.json()) as { data: IssState; source: "live" | "cache" | "sim" };
      setIss(json.data);
      setIssSource(json.source);
      const pos = latLonToXY(json.data.latitude, json.data.longitude);
      setTrail((prev) => {
        const last = prev[prev.length - 1];
        const base = last && Math.abs(last.x - pos.x) > 360 ? [] : prev;
        return [...base, pos].slice(-24);
      });
    } catch {
      setIssSource("sim");
    }
  }, []);

  useEffect(() => {
    void fetchIss();
    if (!tracking) return;
    const t = setInterval(() => void fetchIss(), 5000);
    return () => clearInterval(t);
  }, [fetchIss, tracking]);

  const pos = iss ? latLonToXY(iss.latitude, iss.longitude) : { x: 360, y: 180 };
  const regionLabel = iss ? estimateIssRegion(iss.latitude, iss.longitude) : "正在定位…";
  const visibleEvents = trackFilter === "all" ? initialEvents : initialEvents.filter((e) => e.track === trackFilter);

  const trackTabs = [
    { key: "all" as const, label: `全部轨迹（${initialEvents.length}）` },
    { key: "space" as const, label: `深空探索（${initialEvents.filter((e) => e.track === "space").length}）` },
    { key: "ai" as const, label: `人工智能（${initialEvents.filter((e) => e.track === "ai").length}）` },
  ];

  return (
    <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-5 sm:py-7">
      <section className="uq-panel mb-6 px-6 py-7 sm:px-9">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c589]/25 bg-[#e8c589]/[0.08] px-3 py-1 font-mono text-[11px] tracking-wider text-[#e8c589]">
          CHRONICLE · 1950 — 2026 LIVE TELEMETRY
        </div>
        <BlurText text="深空编年史 · 实时轨道雷达" className="mb-2 text-[26px] font-semibold text-[#f5f5f7] sm:text-[30px]" />
        <p className="max-w-[740px] text-[14.5px] leading-7 text-[#9a9aa3]">
          看国际空间站此刻正飞越地球哪片大洲与大洋，回看 1950 年以来深空航天与人工智能并肩前行的关键节点。
        </p>
      </section>

      {/* ISS 实时轨道雷达（含极简世界七大洲海岸线轮廓） */}
      <section id="radar-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold text-[#f5f5f7]">国际空间站（ISS）实时轨道雷达</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e8c589]/30 bg-[#e8c589]/[0.08] px-3 py-1 text-xs font-medium text-[#e8c589]">
              <MapPin className="h-3.5 w-3.5" />
              大致飞越：{regionLabel}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
                issSource === "sim"
                  ? "border-[#e8c589]/30 bg-[#e8c589]/10 text-[#e8c589]"
                  : "border-[#34d399]/30 bg-[#34d399]/10 text-[#34d399]"
              }`}
            >
              <span
                className={`live-pulse h-1.5 w-1.5 rounded-full ${issSource === "sim" ? "bg-[#e8c589]" : "bg-[#34d399]"}`}
              />
              {issSource === "loading"
                ? "连接遥测中…"
                : issSource === "live" || issSource === "cache"
                  ? "LIVE · 实时遥测"
                  : "轨道模型估算"}
            </span>
            <button
              type="button"
              onClick={() => void fetchIss()}
              className="cursor-pointer rounded-full border border-white/14 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#d2d2d7] hover:border-[#e8c589]/35 hover:text-white"
            >
              刷新
            </button>
            <button
              type="button"
              onClick={() => setTracking((t) => !t)}
              className="cursor-pointer rounded-full border border-white/14 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#d2d2d7] hover:border-[#e8c589]/35 hover:text-white"
            >
              {tracking ? "暂停追踪" : "继续追踪"}
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <div className="overflow-hidden rounded-[18px] border border-white/10 bg-[#070709] p-2.5 sm:p-3">
            <svg viewBox="0 0 720 360" className="block h-auto w-full" role="img" aria-label="ISS 世界地图实时经纬雷达图">
              <defs>
                <pattern id="gridPattern" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="720" height="360" fill="url(#gridPattern)" />

              {/* 七大洲极简海岸线轮廓 */}
              <g fill="#16161b" stroke="rgba(232, 197, 137, 0.24)" strokeWidth="0.9" strokeLinejoin="round">
                {WORLD_CONTINENTS.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>

              {/* 赤道与本初子午线 */}
              <line x1="0" y1="180" x2="720" y2="180" stroke="rgba(232,197,137,0.22)" strokeDasharray="5 5" />
              <line x1="360" y1="0" x2="360" y2="360" stroke="rgba(255,255,255,0.12)" strokeDasharray="5 5" />

              {/* 参考轨道正弦线 */}
              <path d={refOrbitD} fill="none" stroke="rgba(122,179,255,0.42)" strokeWidth="1.5" strokeDasharray="4 4" />

              {/* 当前星下点十字线 */}
              <line x1={pos.x} y1="0" x2={pos.x} y2="360" stroke="rgba(232,197,137,0.24)" strokeWidth="0.9" />
              <line x1="0" y1={pos.y} x2="720" y2={pos.y} stroke="rgba(232,197,137,0.24)" strokeWidth="0.9" />

              {trail.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#e8c589"
                  strokeWidth="2.2"
                  opacity="0.9"
                  points={trail.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
                />
              )}

              <g transform={`translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`}>
                <circle className="radar-ping" r="10" fill="none" stroke="#e8c589" strokeWidth="1.8" />
                <circle r="19" fill="rgba(232,197,137,0.10)" stroke="rgba(232,197,137,0.48)" strokeWidth="1" />
                <circle r="4.8" fill="#f3d7a5" />
              </g>

              <text x="12" y="18" fill="#787882" fontSize="10.5" fontFamily="Consolas, monospace">90°N</text>
              <text x="12" y="174" fill="#e8c589" fontSize="10.5" fontFamily="Consolas, monospace" opacity="0.8">EQUATOR 0°</text>
              <text x="12" y="348" fill="#787882" fontSize="10.5" fontFamily="Consolas, monospace">90°S</text>
              <text x="708" y="18" fill="#787882" fontSize="10.5" fontFamily="Consolas, monospace" textAnchor="end">NORAD 25544</text>
              <text x="708" y="348" fill="#e8c589" fontSize="10.5" fontFamily="Consolas, monospace" textAnchor="end">
                {iss ? `LAT ${iss.latitude.toFixed(2)} / LON ${iss.longitude.toFixed(2)}` : "LAT -- / LON --"}
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
              <span className="text-xs text-[#787882]">星下点纬度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#f5f5f7]">
                {iss ? (
                  <MotionNumber
                    value={Math.abs(iss.latitude)}
                    format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                    suffix={iss.latitude >= 0 ? "° N" : "° S"}
                  />
                ) : (
                  "--.--°"
                )}
              </strong>
              <small className="mt-1 text-xs text-[#9a9aa3]">轨道倾角约 51.6°</small>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
              <span className="text-xs text-[#787882]">星下点经度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#f5f5f7]">
                {iss ? (
                  <MotionNumber
                    value={Math.abs(iss.longitude)}
                    format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                    suffix={iss.longitude >= 0 ? "° E" : "° W"}
                  />
                ) : (
                  "--.--°"
                )}
              </strong>
              <small className="mt-1 text-xs text-[#9a9aa3]">等距柱状投影</small>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
              <span className="text-xs text-[#787882]">实时轨道高度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#7ab3ff]">
                {iss ? (
                  <MotionNumber
                    value={iss.altitude}
                    format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
                    suffix=" km"
                  />
                ) : (
                  "---.- km"
                )}
              </strong>
              <small className="mt-1 text-xs text-[#9a9aa3]">400–435 km 近地轨道</small>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
              <span className="text-xs text-[#787882]">飞行速度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#e8c589]">
                {iss ? (
                  <MotionNumber
                    value={iss.velocity / 3600}
                    format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
                    suffix=" km/s"
                  />
                ) : (
                  "-.-- km/s"
                )}
              </strong>
              <small className="mt-1 text-xs text-[#9a9aa3]">
                光照：{iss?.visibility === "daylight" ? "阳照区" : iss?.visibility === "eclipsed" ? "地影区" : "检测中"}
              </small>
            </div>
          </div>
        </div>
      </section>

      {/* 双轨演进时间轴（修复切 Tab 卡片叠压 Bug） */}
      <section id="timeline-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">深空 × AI 双轨演进时间轴</h2>
        </div>

        <div className="mb-6">
          <SpringTabs layoutId="timeline-track-tabs" options={trackTabs} value={trackFilter} onChange={setTrackFilter} />
        </div>

        <motion.div
          key={trackFilter}
          initial={{ opacity: 0.25, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="timeline-spine relative py-2"
        >
          {visibleEvents.map((ev, idx) => {
            const isAi = ev.track === "ai";
            const isRight = idx % 2 === 1;
            return (
              <div
                key={ev.id}
                className={`relative w-full pb-5 pl-10 min-[861px]:w-1/2 ${
                  isRight
                    ? "min-[861px]:ml-[50%] min-[861px]:pl-8 min-[861px]:pr-0"
                    : "min-[861px]:ml-0 min-[861px]:pl-0 min-[861px]:pr-8"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-5 h-2.5 w-2.5 rounded-full border-2 border-[#0b0b0d] left-[11px] ${
                    isAi
                      ? "bg-[#e8c589] shadow-[0_0_0_3px_rgba(232,197,137,0.22)]"
                      : "bg-[#7ab3ff] shadow-[0_0_0_3px_rgba(122,179,255,0.22)]"
                  } ${isRight ? "min-[861px]:-left-[5px]" : "min-[861px]:left-auto min-[861px]:-right-[5px]"}`}
                />
                <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 transition-colors hover:border-[#e8c589]/30">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className={`font-mono text-sm font-semibold ${isAi ? "text-[#e8c589]" : "text-[#7ab3ff]"}`}>
                      {ev.year}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        isAi
                          ? "border-[#e8c589]/25 bg-[#e8c589]/10 text-[#e8c589]"
                          : "border-[#7ab3ff]/25 bg-[#7ab3ff]/10 text-[#7ab3ff]"
                      }`}
                    >
                      {isAi ? "人工智能" : "深空探索"}
                    </span>
                  </div>
                  <h3 className="mb-1.5 text-[15.5px] font-semibold text-[#f5f5f7]">{ev.title}</h3>
                  <p className="text-[13.5px] leading-6 text-[#9a9aa3]">{ev.description}</p>
                </SpotlightCard>
              </div>
            );
          })}
        </motion.div>
      </section>

      {/* 当 AI 遇见深空：可点击深读专题 */}
      <section id="fusion-section" className="uq-panel p-6 sm:p-8">
        <h2 className="mb-5 text-xl font-semibold text-[#f5f5f7]">当 AI 遇见深空 · 四大真实案例</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FUSION_TOPICS.map((t) => (
            <SpotlightCard
              key={t.id}
              role="button"
              tabIndex={0}
              onClick={() => setActiveFusion(t)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActiveFusion(t);
                }
              }}
              className="flex cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] p-5 transition-colors hover:border-[#e8c589]/35"
            >
              <span
                className={`mb-2.5 inline-block self-start rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  t.isGold
                    ? "border-[#e8c589]/25 bg-[#e8c589]/10 text-[#e8c589]"
                    : "border-[#7ab3ff]/25 bg-[#7ab3ff]/10 text-[#7ab3ff]"
                }`}
              >
                {t.tag}
              </span>
              <h3 className="mb-2 text-[17px] font-semibold text-[#f5f5f7]">{t.title}</h3>
              <p className="mb-4 flex-1 text-[13.5px] leading-6 text-[#9a9aa3]">{t.desc}</p>
              <div className="flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs font-medium text-[#e8c589]">
                <span>{t.metrics[0]?.label}：{t.metrics[0]?.value}</span>
                <span className="inline-flex items-center gap-1">
                  阅读案例
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* 专题深读弹窗 */}
      <AnimatePresence>
        {activeFusion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveFusion(null)}
            className="fixed inset-0 z-[170] flex items-center justify-center bg-black/84 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="fusionModalTitle"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[86vh] w-full max-w-[680px] flex-col overflow-hidden rounded-[22px] border border-white/12 bg-[#0d0d10]"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
                <div>
                  <span className="mb-2 inline-block rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#e8c589]">
                    {activeFusion.tag}
                  </span>
                  <h3 id="fusionModalTitle" className="text-xl font-semibold text-[#f5f5f7]">
                    {activeFusion.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveFusion(null)}
                  aria-label="关闭专题"
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#d2d2d7] hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col gap-5 overflow-y-auto px-6 py-5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {activeFusion.metrics.map((m) => (
                    <div key={m.label} className="rounded-xl border border-white/[0.08] bg-[#141418] px-3.5 py-3">
                      <span className="block text-[11px] text-[#787882]">{m.label}</span>
                      <strong className="mt-0.5 block font-mono text-[13px] text-[#e8c589]">{m.value}</strong>
                    </div>
                  ))}
                </div>

                <div className="space-y-3.5 text-[14.5px] leading-7 text-[#d2d2d7]">
                  {activeFusion.article.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="border-t border-white/[0.08] pt-3 text-xs text-[#787882]">
                  {activeFusion.sourceNote}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BookmarkNav
        title="深空编年史"
        items={[
          { href: "#radar-section", label: "实时轨道雷达" },
          { href: "#timeline-section", label: "双轨时间轴" },
          { href: "#fusion-section", label: "AI 赋能深空" },
          { href: "#site-footer", label: "底部导航" },
        ]}
        extraLinks={[
          { href: "/", label: "探索大厅 →" },
          { href: "/lab", label: "科学展厅 →" },
          { href: "/models", label: "AI 选型台 →" },
          { href: "#", label: "回到顶部 ↑" },
        ]}
      />
    </main>
  );
}
