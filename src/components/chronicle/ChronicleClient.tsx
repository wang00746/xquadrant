"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FUSION_TOPICS, type ChronicleEvent, type IssState } from "@/lib/seed-data";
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

export function ChronicleClient({ initialEvents }: { initialEvents: ChronicleEvent[] }) {
  const [iss, setIss] = useState<IssState | null>(null);
  const [issSource, setIssSource] = useState<"loading" | "live" | "cache" | "sim">("loading");
  const [tracking, setTracking] = useState(true);
  const [trail, setTrail] = useState<Array<{ x: number; y: number }>>([]);
  const [trackFilter, setTrackFilter] = useState<"all" | "space" | "ai">("all");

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
  const visibleEvents = trackFilter === "all" ? initialEvents : initialEvents.filter((e) => e.track === trackFilter);

  const trackTabs = [
    { key: "all" as const, label: `全部轨迹（${initialEvents.length}）` },
    { key: "space" as const, label: `深空探索（${initialEvents.filter((e) => e.track === "space").length}）` },
    { key: "ai" as const, label: `人工智能（${initialEvents.filter((e) => e.track === "ai").length}）` },
  ];

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 py-7">
      <section className="uq-panel mb-6 bg-gradient-to-br from-[#10192a]/92 to-[#0e131e]/92 px-7 py-7 sm:px-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/30 bg-[#2dd4bf]/[0.09] px-3 py-1 font-mono text-xs tracking-wider text-[#2dd4bf]">
          CHRONICLE · 1950 — 2026 LIVE TELEMETRY
        </div>
        <BlurText text="深空编年史 · 实时轨道雷达" className="mb-2 text-[28px] font-bold text-[#f5f7fb]" />
        <p className="max-w-[780px] text-[14.5px] text-[#98a6be]">
          经由服务端 /api/iss 代理缓存实时追踪国际空间站位置，串联从数据库读取的 1950 年以来深空航天与人工智能双轨里程碑。
        </p>
      </section>

      {/* ISS 实时轨道雷达 */}
      <section id="radar-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#f5f7fb]">国际空间站（ISS）实时轨道雷达</h2>
            <p className="text-[13px] text-[#98a6be]">每 5 秒同步后端 /api/iss（内置短缓存与 51.6° 倾角物理推演兜底）</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
                issSource === "sim"
                  ? "border-[#f5b971]/35 bg-[#f5b971]/10 text-[#f5b971]"
                  : "border-[#2dd4bf]/30 bg-[#2dd4bf]/10 text-[#2dd4bf]"
              }`}
            >
              <span
                className={`live-pulse h-1.5 w-1.5 rounded-full ${issSource === "sim" ? "bg-[#f5b971]" : "bg-[#2dd4bf]"}`}
              />
              {issSource === "loading"
                ? "正在接入遥测…"
                : issSource === "live"
                  ? "LIVE · 服务端实时遥测"
                  : issSource === "cache"
                    ? "CACHE · 服务端实时缓存"
                    : "SIM · 离线物理推演"}
            </span>
            <button
              type="button"
              onClick={() => void fetchIss()}
              className="cursor-pointer rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.06] px-3.5 py-1.5 text-xs font-bold text-[#d8e0ee] hover:bg-[#8ab4ff]/15"
            >
              立即刷新
            </button>
            <button
              type="button"
              onClick={() => setTracking((t) => !t)}
              className="cursor-pointer rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.06] px-3.5 py-1.5 text-xs font-bold text-[#d8e0ee] hover:bg-[#8ab4ff]/15"
            >
              {tracking ? "暂停追踪" : "继续追踪"}
            </button>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
          <div className="overflow-hidden rounded-[18px] border border-[#58a6ff]/25 bg-[#080d16] p-3">
            <svg viewBox="0 0 720 360" className="block h-auto w-full" role="img" aria-label="ISS 实时经纬雷达图">
              <defs>
                <pattern id="gridPattern" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(138, 180, 255, 0.12)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="720" height="360" fill="url(#gridPattern)" />
              <line x1="0" y1="180" x2="720" y2="180" stroke="rgba(45,212,191,0.25)" strokeDasharray="5 5" />
              <line x1="360" y1="0" x2="360" y2="360" stroke="rgba(138,180,255,0.2)" strokeDasharray="5 5" />
              <path d={refOrbitD} fill="none" stroke="rgba(88,166,255,0.52)" strokeWidth="1.8" strokeDasharray="4 4" />
              <line x1={pos.x} y1="0" x2={pos.x} y2="360" stroke="rgba(45,212,191,0.28)" />
              <line x1="0" y1={pos.y} x2="720" y2={pos.y} stroke="rgba(45,212,191,0.28)" />
              {trail.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#2dd4bf"
                  strokeWidth="2"
                  opacity="0.85"
                  points={trail.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
                />
              )}
              <g transform={`translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`}>
                <circle className="radar-ping" r="10" fill="none" stroke="#2dd4bf" strokeWidth="1.6" />
                <circle r="18" fill="rgba(45,212,191,0.08)" stroke="rgba(45,212,191,0.4)" strokeWidth="1" />
                <circle r="4.5" fill="#2dd4bf" />
              </g>
              <text x="12" y="20" fill="#8696b0" fontSize="11" fontFamily="Consolas, monospace">90°N</text>
              <text x="12" y="174" fill="#2dd4bf" fontSize="11" fontFamily="Consolas, monospace">EQUATOR 0°</text>
              <text x="12" y="348" fill="#8696b0" fontSize="11" fontFamily="Consolas, monospace">90°S</text>
              <text x="646" y="20" fill="#8696b0" fontSize="11" fontFamily="Consolas, monospace">NORAD 25544</text>
              <text x="708" y="348" fill="#8ab4ff" fontSize="11" fontFamily="Consolas, monospace" textAnchor="end">
                {iss ? `LAT ${iss.latitude.toFixed(2)} / LON ${iss.longitude.toFixed(2)}` : "LAT -- / LON --"}
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.09] bg-[#151c29] p-4">
              <span className="text-xs text-[#8696b0]">星下点纬度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#f5f7fb]">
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
              <small className="mt-1 text-xs text-[#98a6be]">轨道倾角约 51.6°</small>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.09] bg-[#151c29] p-4">
              <span className="text-xs text-[#8696b0]">星下点经度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#f5f7fb]">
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
              <small className="mt-1 text-xs text-[#98a6be]">等距柱状投影</small>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.09] bg-[#151c29] p-4">
              <span className="text-xs text-[#8696b0]">实时轨道高度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#8ab4ff]">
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
              <small className="mt-1 text-xs text-[#98a6be]">400–435 km 近地轨道</small>
            </div>
            <div className="flex flex-col justify-center rounded-2xl border border-white/[0.09] bg-[#151c29] p-4">
              <span className="text-xs text-[#8696b0]">飞行速度</span>
              <strong className="mt-1 font-mono text-[19px] text-[#2dd4bf]">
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
              <small className="mt-1 text-xs text-[#98a6be]">
                光照：{iss?.visibility === "daylight" ? "阳照区" : iss?.visibility === "eclipsed" ? "地影区" : "检测中"}
              </small>
            </div>
          </div>
        </div>
      </section>

      {/* 双轨演进时间轴（数据库动态驱动） */}
      <section id="timeline-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-[#f5f7fb]">深空 × AI 双轨演进时间轴</h2>
          <p className="text-[13px] text-[#98a6be]">来自后端数据库，可在管理后台随时新增或编辑节点并立即同步前台</p>
        </div>

        <div className="mb-6">
          <SpringTabs layoutId="timeline-track-tabs" options={trackTabs} value={trackFilter} onChange={setTrackFilter} />
        </div>

        <div className="timeline-spine relative py-2">
          <AnimatePresence mode="popLayout">
            {visibleEvents.map((ev, idx) => {
              const isAi = ev.track === "ai";
              const isRight = idx % 2 === 1;
              return (
                <motion.div
                  key={ev.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className={`relative w-full pb-6 pl-10 min-[861px]:w-1/2 ${
                    isRight ? "min-[861px]:left-1/2 min-[861px]:pl-8 min-[861px]:pr-0" : "min-[861px]:left-0 min-[861px]:pl-0 min-[861px]:pr-8"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-4 h-3 w-3 rounded-full border-2 border-[#070a0f] left-2.5 ${
                      isAi ? "bg-[#2dd4bf] shadow-[0_0_0_3px_rgba(45,212,191,0.28)]" : "bg-[#58a6ff] shadow-[0_0_0_3px_rgba(88,166,255,0.28)]"
                    } ${isRight ? "min-[861px]:-left-1.5" : "min-[861px]:left-auto min-[861px]:-right-1.5"}`}
                  />
                  <SpotlightCard className="rounded-2xl border border-white/[0.09] bg-[#151c29] p-4 transition-colors hover:border-[#8ab4ff]/35">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className={`font-mono text-sm font-bold ${isAi ? "text-[#2dd4bf]" : "text-[#8ab4ff]"}`}>
                        {ev.year}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          isAi
                            ? "border-[#2dd4bf]/25 bg-[#2dd4bf]/10 text-[#2dd4bf]"
                            : "border-[#58a6ff]/25 bg-[#58a6ff]/10 text-[#8ab4ff]"
                        }`}
                      >
                        {isAi ? "人工智能" : "深空探索"}
                      </span>
                    </div>
                    <h3 className="mb-1.5 text-base font-bold text-[#f5f7fb]">{ev.title}</h3>
                    <p className="text-[13.5px] leading-6 text-[#98a6be]">{ev.description}</p>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      {/* 当 AI 遇见深空 */}
      <section id="fusion-section" className="uq-panel p-6 sm:p-8">
        <h2 className="mb-1 text-xl font-bold text-[#f5f7fb]">当 AI 遇见深空 · 四大前沿交叉专题</h2>
        <p className="mb-5 text-[13px] text-[#98a6be]">人工智能正在成为天文学家与航天工程师不可或缺的「超级副驾」</p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FUSION_TOPICS.map((t) => (
            <SpotlightCard key={t.title} className="rounded-[20px] border border-white/[0.09] bg-[#151c29] p-5">
              <span
                className={`mb-2.5 inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                  t.isCyan
                    ? "border-[#2dd4bf]/25 bg-[#2dd4bf]/10 text-[#2dd4bf]"
                    : "border-[#58a6ff]/25 bg-[#58a6ff]/10 text-[#8ab4ff]"
                }`}
              >
                {t.tag}
              </span>
              <h3 className="mb-2 text-[17px] font-bold text-[#f5f7fb]">{t.title}</h3>
              <p className="text-[13.5px] leading-6 text-[#98a6be]">{t.desc}</p>
            </SpotlightCard>
          ))}
        </div>
      </section>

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
