"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import BezierEasing from "bezier-easing";
import { COMMS_TARGETS, LAB_PLANETS, SCIENCE_ARCHIVE_META, type ScienceCategory, type ScienceItem } from "@/lib/seed-data";
import { useApp } from "@/components/providers/AppProvider";
import { BlurText } from "@/components/motion/BlurText";
import { MotionNumber } from "@/components/motion/MotionNumber";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { AnimatedLikeButton } from "@/components/motion/AnimatedLikeButton";
import { AnimatedCopyButton } from "@/components/motion/AnimatedCopyButton";
import { BookmarkNav } from "@/components/layout/BookmarkNav";

const BEAM_EASE = BezierEasing(0.28, 0.08, 0.22, 1);

const LAB_CATEGORIES = [
  { key: "all" as const, label: "全部" },
  { key: "space" as const, label: "航天探索" },
  { key: "experiment" as const, label: "空间实验" },
  { key: "compute" as const, label: "前沿算力" },
];

type CommsKey = keyof typeof COMMS_TARGETS;

const COMMS_OPTIONS: Array<{ key: CommsKey; label: string }> = [
  { key: "moon", label: "月球" },
  { key: "mars", label: "火星（近距）" },
  { key: "jupiter", label: "木星" },
  { key: "pluto", label: "冥王星" },
  { key: "voyager", label: "旅行者 1 号" },
  { key: "proxima", label: "比邻星" },
];

const QUICK_JUMP = [
  { href: "#orbit-section", label: "天宫实拍" },
  { href: "#gallery-section", label: "科学影像" },
  { href: "#gravity-section", label: "星球重力" },
  { href: "#comms-section", label: "光速通信" },
  { href: "#velocity-section", label: "宇宙速度" },
  { href: "#agent-section", label: "AI 实测视频" },
];

export function LabClient({ initialItems }: { initialItems: ScienceItem[] }) {
  const { favorites, likedKeys, toggleFavorite, toggleLike, openLightbox } = useApp();
  const favIds = new Set(favorites.map((f) => f.id));

  // 科学影像数据库列表
  const [items, setItems] = useState<ScienceItem[]>(initialItems);
  const [category, setCategory] = useState<"all" | ScienceCategory>("all");
  const [keyword, setKeyword] = useState("");

  const filtered = items.filter((it) => {
    const matchCat = category === "all" || it.category === category;
    const kw = keyword.trim().toLowerCase();
    const matchKw =
      !kw ||
      it.title.toLowerCase().includes(kw) ||
      it.tag.toLowerCase().includes(kw) ||
      it.summary.toLowerCase().includes(kw);
    return matchCat && matchKw;
  });

  const handleLikeScience = async (id: string) => {
    const res = await toggleLike("science", id);
    if (!res) return;
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, likesCount: res.count } : it)));
  };

  // 互动实验一：6 大天体体重与弹跳（严格保持输入框初始为空）
  const [weightInput, setWeightInput] = useState("");
  const [calcWeight, setCalcWeight] = useState<number | null>(null);
  const [weightTip, setWeightTip] = useState("请输入大于 0 的体重数值。");
  const maxG = Math.max(...LAB_PLANETS.map((p) => p.g));

  const runWeightCalc = () => {
    const w = parseFloat(weightInput.trim());
    if (Number.isNaN(w) || w <= 0) {
      setCalcWeight(null);
      setWeightTip("请输入大于 0 的体重数值。");
      return;
    }
    setCalcWeight(w);
    setWeightTip("");
  };

  const shareWeightText =
    calcWeight !== null
      ? `我在未知象限测了星球体重（地球 ${calcWeight} kg）：` +
        LAB_PLANETS.filter((p) => p.name !== "地球")
          .map((p) => `${p.name} ${((calcWeight * p.g) / 9.8).toFixed(1)}kg`)
          .join("，") +
        `。月球上能跳约 ${(0.5 * (9.8 / 1.62)).toFixed(2)}m！`
      : "";

  // 互动实验二：深空光速通信模拟器
  const [commsKey, setCommsKey] = useState<CommsKey>("moon");
  const [commsStatus, setCommsStatus] = useState("READY · 点击「发射脉冲信号」模拟一次往返确认");
  const linkPathRef = useRef<SVGPathElement | null>(null);
  const pulseDotRef = useRef<SVGCircleElement | null>(null);
  const pulseGlowRef = useRef<SVGCircleElement | null>(null);
  const targetPingRef = useRef<SVGCircleElement | null>(null);
  const commsRafRef = useRef<number | null>(null);
  const pingRafRef = useRef<number | null>(null);

  const stopComms = () => {
    if (commsRafRef.current !== null) {
      cancelAnimationFrame(commsRafRef.current);
      commsRafRef.current = null;
    }
    if (pingRafRef.current !== null) {
      cancelAnimationFrame(pingRafRef.current);
      pingRafRef.current = null;
    }
    pulseDotRef.current?.setAttribute("opacity", "0");
    pulseGlowRef.current?.setAttribute("opacity", "0");
    if (targetPingRef.current) {
      targetPingRef.current.setAttribute("opacity", "0");
      targetPingRef.current.setAttribute("r", "22");
    }
  };

  const fireComms = () => {
    stopComms();
    const data = COMMS_TARGETS[commsKey];
    const pathEl = linkPathRef.current;
    const dot = pulseDotRef.current;
    const glow = pulseGlowRef.current;
    if (!pathEl || !dot || !glow) return;

    const totalLen = pathEl.getTotalLength();
    const durationMs = data.dur * 1000;
    const startTime = performance.now();
    let returned = false;

    dot.setAttribute("fill", "#e8c589");
    glow.setAttribute("fill", "#e8c589");
    dot.setAttribute("opacity", "1");
    glow.setAttribute("opacity", "0.28");
    setCommsStatus(`TRANSMITTING · 去程光束飞往 ${data.name}...`);

    const triggerPing = () => {
      const ping = targetPingRef.current;
      if (!ping) return;
      ping.setAttribute("stroke", data.color);
      const p0 = performance.now();
      const pTick = (now: number) => {
        const p = Math.min((now - p0) / 550, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        ping.setAttribute("r", (22 + eased * 24).toFixed(1));
        ping.setAttribute("opacity", ((1 - p) * 0.85).toFixed(2));
        if (p < 1) pingRafRef.current = requestAnimationFrame(pTick);
        else {
          pingRafRef.current = null;
          ping.setAttribute("opacity", "0");
        }
      };
      pingRafRef.current = requestAnimationFrame(pTick);
    };

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      let ratio: number;
      if (progress <= 0.5) {
        ratio = BEAM_EASE(progress / 0.5);
      } else {
        if (!returned) {
          returned = true;
          dot.setAttribute("fill", "#7ab3ff");
          glow.setAttribute("fill", "#7ab3ff");
          setCommsStatus("ECHO RETURNING · 收到回波，正在传回地球...");
          triggerPing();
        }
        ratio = 1 - BEAM_EASE((progress - 0.5) / 0.5);
      }
      const pt = pathEl.getPointAtLength(ratio * totalLen);
      dot.setAttribute("cx", pt.x.toFixed(1));
      dot.setAttribute("cy", pt.y.toFixed(1));
      glow.setAttribute("cx", pt.x.toFixed(1));
      glow.setAttribute("cy", pt.y.toFixed(1));

      if (progress < 1) {
        commsRafRef.current = requestAnimationFrame(tick);
      } else {
        commsRafRef.current = null;
        dot.setAttribute("opacity", "0");
        glow.setAttribute("opacity", "0");
        setCommsStatus(`ACK RECEIVED · 真实往返需耗时 ${data.roundTrip}`);
      }
    };

    commsRafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => stopComms(), []);

  // 互动实验三：第一与第二宇宙速度发射台
  const [velocity, setVelocity] = useState(7.9);
  const velocityPathRef = useRef<SVGPathElement | null>(null);
  const probeRef = useRef<SVGCircleElement | null>(null);

  let orbitD = "M 210 78 A 52 52 0 1 1 209.9 78";
  let orbitStroke = "#e8c589";
  let orbitTitle = "稳定近地圆轨道（第一宇宙速度 ≈ 7.9 km/s）";
  let orbitDesc = "刚好抵消地球引力下坠，探测器以约 90 分钟周期持续绕地球飞行——这正是空间站与近地卫星的运行区间。";

  if (velocity < 7.8) {
    const reach = Math.min(1, (velocity - 4.0) / 3.8);
    const endX = 210 + 48 + reach * 22;
    const endY = 92 + (1 - reach) * 16;
    orbitD = `M 210 78 Q ${(246 + reach * 34).toFixed(1)} ${(72 - reach * 12).toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
    orbitStroke = "#f59e0b";
    orbitTitle = "亚轨道弹道 · 坠回地球表面";
    orbitDesc = "速度低于第一宇宙速度（7.9 km/s），向心加速度不足以维持绕飞，探测器飞行一段弧线后会落回地表。";
  } else if (velocity > 8.2 && velocity < 11.2) {
    const rx = 56 + ((velocity - 8.2) / 3.0) * 105;
    const ry = 54 + ((velocity - 8.2) / 3.0) * 58;
    orbitD = `M 210 78 A ${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 1 209.9 78`;
    orbitStroke = "#7ab3ff";
    orbitTitle = "高能椭圆转移轨道（7.9 — 11.2 km/s）";
    orbitDesc = "远地点高度随速度急剧拉伸，可用于发射地球同步轨道卫星、中继星，或通过霍曼转移进入地月通道。";
  } else if (velocity >= 11.2) {
    const curve = Math.max(24, 96 - (velocity - 11.2) * 26);
    orbitD = `M 210 78 Q ${(280 + (velocity - 11.2) * 16).toFixed(1)} ${curve.toFixed(1)} 410 ${Math.max(16, 48 - (velocity - 11.2) * 12).toFixed(1)}`;
    orbitStroke = "#34d399";
    orbitTitle = "地球逃逸轨道（第二宇宙速度 ≥ 11.2 km/s）";
    orbitDesc = "动能已大于地球引力束缚，探测器将永久离开地球引力井，驶向火星、木星等深空行星际空间！";
  }

  useEffect(() => {
    const pathEl = velocityPathRef.current;
    const probe = probeRef.current;
    if (!pathEl || !probe) return;
    let rafId = 0;
    const start = performance.now();
    const cycleMs = velocity < 7.8 ? 2200 : velocity < 11.2 ? 3200 : 2400;
    const loop = (now: number) => {
      const len = pathEl.getTotalLength();
      if (len > 0) {
        const p = ((now - start) % cycleMs) / cycleMs;
        const pt = pathEl.getPointAtLength(p * len);
        probe.setAttribute("cx", pt.x.toFixed(1));
        probe.setAttribute("cy", pt.y.toFixed(1));
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [velocity, orbitD]);

  const currentComms = COMMS_TARGETS[commsKey];

  return (
    <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-5 sm:py-7">
      <section className="uq-panel mb-6 px-6 py-7 sm:px-9">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c589]/25 bg-[#e8c589]/[0.08] px-3 py-1 font-mono text-[11px] tracking-wider text-[#e8c589]">
          SCIENCE LAB · INTERACTIVE SIMULATOR
        </div>
        <BlurText text="科学展厅 · 影像与互动实验" className="mb-2 text-[26px] font-semibold text-[#f5f5f7] sm:text-[30px]" />
        <p className="mb-5 max-w-[740px] text-[14.5px] leading-7 text-[#9a9aa3]">
          看天宫实拍、翻阅空间与算力影像，再亲手试试星球重力换算、深空光速延迟和火箭逃逸速度。
        </p>

        {/* 页内快速跳转锚点条 */}
        <div className="flex flex-wrap gap-2 border-t border-white/[0.08] pt-4">
          {QUICK_JUMP.map((it) => (
            <a
              key={it.href}
              href={it.href}
              className="rounded-full border border-white/10 bg-[#121215] px-3.5 py-1.5 text-xs font-medium text-[#d2d2d7] no-underline transition-colors hover:border-[#e8c589]/35 hover:text-[#e8c589]"
            >
              {it.label}
            </a>
          ))}
        </div>
      </section>

      {/* 天宫实拍 */}
      <SpotlightCard className="mb-6 flex flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#0b0b0d] md:flex-row">
        <div id="orbit-section" className="min-h-[230px] w-full shrink-0 bg-black md:w-[44%]">
          <video
            src="/assets/home/天宫空间站在轨实拍.mp4"
            poster="/assets/home/天宫空间站封面.jpg"
            controls
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col justify-center p-6 sm:p-7">
          <span className="mb-2.5 inline-block self-start rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2.5 py-0.5 text-xs font-medium text-[#e8c589]">
            中国天宫 · 在轨实验环境
          </span>
          <h3 className="mb-1.5 text-xl font-semibold text-[#f5f5f7]">微重力下的国家太空实验室</h3>
          <div className="mb-3 font-mono text-[11.5px] text-[#9a9aa3]">
            轨道高度：约 400 km · 绕飞周期：90 min · 署名：CMSE
          </div>
          <p className="mb-4 text-[14px] leading-7 text-[#d2d2d7]">
            画面展示中国天宫空间站在近地轨道的运行状态。在核心舱与实验舱持续失重环境里，浮力对流几乎消失，航天员得以开展地面无法复现的燃烧、流体与生命科学实验。
          </p>
          <Link
            href="/chronicle#radar-section"
            className="inline-flex self-start rounded-full border border-white/14 bg-white/[0.04] px-4 py-1.5 text-[13px] font-medium text-[#d2d2d7] no-underline hover:border-[#e8c589]/35 hover:text-[#e8c589]"
          >
            打开 ISS 实时在轨雷达 →
          </Link>
        </div>
      </SpotlightCard>

      {/* 宇宙与前沿科技影像 */}
      <section id="gallery-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">宇宙与前沿科技影像</h2>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <SpringTabs layoutId="lab-cat-tabs" options={LAB_CATEGORIES} value={category} onChange={setCategory} />
          <input
            id="labSearchInput"
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="输入关键词搜索影像..."
            className="min-w-[180px] max-w-[260px] flex-1 rounded-full border border-white/14 bg-[#070709] px-4 py-2 text-[13.5px] text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/45"
          />
          <span className="ml-auto font-mono text-[12.5px] text-[#787882]">
            显示 {filtered.length} / {items.length} 项
          </span>
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#787882]">没有找到匹配的影像，请更换关键词或切换分类。</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((it, idx) => {
              const isFav = favIds.has(it.id);
              const isLiked = likedKeys.has(`science:${it.id}`);
              return (
                <SpotlightCard
                  key={it.id}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    openLightbox(
                      filtered.map((x) => {
                        const meta = SCIENCE_ARCHIVE_META[x.id];
                        return {
                          src: x.src,
                          tag: x.tag,
                          title: x.title,
                          desc: x.detailDesc,
                          scienceNote: meta?.scienceNote,
                          mission: meta?.mission,
                          location: meta?.location,
                          date: meta?.date,
                          credit: x.credit,
                        };
                      }),
                      idx
                    )
                  }
                  className="flex cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] transition-colors hover:border-[#e8c589]/35"
                >
                  <div className="h-[175px] w-full overflow-hidden bg-black">
                    <img
                      src={it.src}
                      alt={it.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className="mb-2 inline-block self-start rounded-full border border-[#e8c589]/22 bg-[#e8c589]/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-[#e8c589]">
                      {it.tag}
                    </span>
                    <h3 className="mb-1.5 text-[16px] font-semibold text-[#f5f5f7]">{it.title}</h3>
                    <p className="flex-1 text-[13px] leading-6 text-[#9a9aa3]">{it.summary}</p>
                    <div
                      className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <AnimatedLikeButton
                        liked={isLiked}
                        count={it.likesCount}
                        onToggle={() => void handleLikeScience(it.id)}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void toggleFavorite({
                            id: it.id,
                            type: "科学影像",
                            title: it.title,
                            subtitle: it.tag,
                            img: it.src,
                            isIcon: false,
                            href: "/lab#gallery-section",
                          })
                        }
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
        )}
      </section>

      {/* 互动实验一：6 大天体星球重力（严格保留输入框初始为空） */}
      <section id="gravity-section" className="uq-panel mb-6 p-6 sm:p-8">
        <h2 className="mb-4 text-xl font-semibold text-[#f5f5f7]">互动实验一：你在别的星球有多重、能跳多高</h2>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <label htmlFor="labWeightInput" className="text-sm font-medium text-[#f5f5f7]">
            输入你的体重（kg）
          </label>
          <input
            id="labWeightInput"
            type="number"
            value={weightInput}
            onChange={(e) => setWeightInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") runWeightCalc();
            }}
            placeholder="例如：60"
            min={1}
            max={300}
            step={0.5}
            className="w-[120px] rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2 text-sm text-[#f5f5f7] outline-none focus:border-[#e8c589]/50"
          />
          <button
            type="button"
            onClick={runWeightCalc}
            className="cursor-pointer rounded-full bg-[#e8c589] px-5 py-2 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5] active:scale-95"
          >
            开始换算
          </button>
          {calcWeight !== null && (
            <AnimatedCopyButton text={shareWeightText} label="复制换算结果" copiedLabel="已复制结果" />
          )}
        </div>
        <p className="mb-4 text-[13px] text-[#787882]">
          质量不变，变化的是引力。以地球原地起跳 0.50 m 为基准同步换算弹跳高度；重力加速度单位 m/s²。
        </p>

        {calcWeight === null ? (
          <p className="text-[13px] text-[#787882]">{weightTip}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {LAB_PLANETS.map((p) => {
              const wVal = (calcWeight * p.g) / 9.8;
              const jVal = 0.5 * (9.8 / p.g);
              const pct = `${((p.g / maxG) * 100).toFixed(1)}%`;
              return (
                <div key={p.name} className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
                  <span className="text-[13px] font-medium text-[#9a9aa3]">
                    {p.name}（g = {p.g} m/s²）
                  </span>
                  <strong className="mt-1.5 block font-mono text-[22px] text-[#f5f5f7]">
                    <MotionNumber value={wVal} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} suffix=" kg" />
                  </strong>
                  <div className="mt-1 font-mono text-xs text-[#e8c589]">
                    起跳高度 ≈{" "}
                    <MotionNumber value={jVal} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} suffix=" m" />
                  </div>
                  <div className="my-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7ab3ff] to-[#e8c589] transition-all duration-500"
                      style={{ width: pct }}
                    />
                  </div>
                  <small className="text-xs leading-5 text-[#9a9aa3]">{p.note}</small>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 互动实验二：深空光速通信模拟器 */}
      <section id="comms-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">互动实验二：深空光速通信延迟模拟器</h2>
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <SpringTabs
            layoutId="comms-target-tabs"
            options={COMMS_OPTIONS}
            value={commsKey}
            onChange={(key) => {
              stopComms();
              setCommsKey(key);
              setCommsStatus(`TARGET LOCKED · ${COMMS_TARGETS[key].name}（点击发射脉冲信号）`);
            }}
          />
          <button
            type="button"
            onClick={fireComms}
            className="cursor-pointer rounded-full bg-[#e8c589] px-5 py-2 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5] active:scale-95"
          >
            发射脉冲信号
          </button>
        </div>

        <div className="rounded-[18px] border border-white/10 bg-[#070709] p-5">
          <svg viewBox="0 0 900 130" className="block h-auto w-full" role="img" aria-label="光速脉冲模拟图">
            <defs>
              <linearGradient id="linkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7ab3ff" stopOpacity="0.4" />
                <stop offset="50%" stopColor="#e8c589" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#7ab3ff" stopOpacity="0.4" />
              </linearGradient>
            </defs>
            <path
              ref={linkPathRef}
              d="M 80 78 Q 450 22 820 78"
              fill="none"
              stroke="url(#linkGrad)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <circle ref={pulseGlowRef} cx="80" cy="78" r="12" fill="#e8c589" opacity="0" />
            <circle ref={pulseDotRef} cx="80" cy="78" r="5.5" fill="#e8c589" opacity="0" />
            <circle cx="80" cy="78" r="24" fill="#182235" stroke="#7ab3ff" strokeWidth="2" />
            <circle cx="74" cy="72" r="7" fill="#e8c589" opacity="0.35" />
            <text x="80" y="118" fill="#d2d2d7" fontSize="13" textAnchor="middle">
              地球深空站
            </text>
            <circle ref={targetPingRef} cx="820" cy="78" r="22" fill="none" stroke="#e8c589" strokeWidth="2" opacity="0" />
            <circle cx="820" cy="78" r="22" fill="#1e1e24" stroke={currentComms.color} strokeWidth="2" />
            <text x="820" y="118" fill="#d2d2d7" fontSize="13" textAnchor="middle">
              {currentComms.name}
            </text>
            <text x="450" y="114" fill="#e8c589" fontSize="12" fontFamily="Consolas, monospace" textAnchor="middle">
              {commsStatus}
            </text>
          </svg>

          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-3">
              <span className="block text-xs text-[#787882]">当前目标</span>
              <strong className="font-mono text-[15px] text-[#f5f5f7]">{currentComms.name}</strong>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-3">
              <span className="block text-xs text-[#787882]">参考距离</span>
              <strong className="font-mono text-[15px] text-[#f5f5f7]">{currentComms.dist}</strong>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-3">
              <span className="block text-xs text-[#787882]">单程光时</span>
              <strong className="font-mono text-[15px] text-[#7ab3ff]">{currentComms.oneWay}</strong>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#121215] p-3">
              <span className="block text-xs text-[#787882]">往返确认时间</span>
              <strong className="font-mono text-[15px] text-[#e8c589]">{currentComms.roundTrip}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* 互动实验三：宇宙速度发射台 */}
      <section id="velocity-section" className="uq-panel mb-6 p-6 sm:p-8">
        <h2 className="mb-5 text-xl font-semibold text-[#f5f5f7]">互动实验三：第一与第二宇宙速度发射台</h2>

        <div className="grid items-center gap-5 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <label htmlFor="velocitySlider" className="text-[13px] font-medium text-[#f5f5f7]">
                发射速度
              </label>
              <input
                id="velocitySlider"
                type="range"
                min={4.0}
                max={13.5}
                step={0.1}
                value={velocity}
                onChange={(e) => setVelocity(parseFloat(e.target.value))}
                className="flex-1 cursor-pointer accent-[#e8c589]"
              />
              <span className="min-w-[116px] text-right font-mono text-[22px] font-semibold text-[#e8c589]">
                <MotionNumber
                  value={velocity}
                  format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
                  suffix=" km/s"
                />
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { v: 6.0, label: "6.0 坠落" },
                { v: 7.9, label: "7.9 第一宇宙速度" },
                { v: 9.8, label: "9.8 椭圆高轨" },
                { v: 11.2, label: "11.2 第二宇宙速度" },
              ].map((preset) => (
                <button
                  key={preset.v}
                  type="button"
                  onClick={() => setVelocity(preset.v)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    Math.abs(velocity - preset.v) < 0.05
                      ? "border-[#f5f5f7] bg-[#f5f5f7] text-[#09090b]"
                      : "border-white/12 bg-white/[0.04] text-[#9a9aa3] hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
              <strong className="mb-1 block text-base text-[#f5f5f7]">{orbitTitle}</strong>
              <p className="text-[13.5px] leading-6 text-[#9a9aa3]">{orbitDesc}</p>
            </div>
          </div>

          <div className="rounded-[18px] border border-white/10 bg-[#070709] p-3.5">
            <svg viewBox="0 0 420 260" className="block h-auto w-full" role="img" aria-label="宇宙速度轨道图">
              <circle cx="210" cy="130" r="108" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 6" />
              <path ref={velocityPathRef} d={orbitD} fill="none" stroke={orbitStroke} strokeWidth="2.4" strokeLinecap="round" />
              <circle ref={probeRef} cx="210" cy="78" r="4.5" fill="#f3d7a5" />
              <circle cx="210" cy="130" r="38" fill="#182235" stroke="#7ab3ff" strokeWidth="2" />
              <circle cx="200" cy="118" r="10" fill="#e8c589" opacity="0.25" />
              <text x="210" y="134" fill="#f5f5f7" fontSize="12" textAnchor="middle">
                地球
              </text>
              <circle cx="210" cy="78" r="4" fill="#e8c589" />
              <text x="220" y="75" fill="#e8c589" fontSize="11" fontFamily="Consolas, monospace">
                LAUNCH
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* AI 实测视频演示 */}
      <SpotlightCard className="mb-5 flex flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#0b0b0d] md:flex-row">
        <div id="agent-section" className="min-h-[240px] w-full shrink-0 bg-black md:w-[44%]">
          <video
            src="/assets/lab/GPT网球三维轨迹.mp4"
            poster="/assets/lab/GPT网球三维轨迹封面.jpg"
            controls
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col justify-center p-6 sm:p-7">
          <span className="mb-2.5 inline-block self-start rounded-full border border-[#e8c589]/25 bg-[#e8c589]/10 px-2.5 py-0.5 text-xs font-medium text-[#e8c589]">
            音视频多模态 · OpenAI GPT-6.3 Astra
          </span>
          <h3 className="mb-1.5 text-xl font-semibold text-[#f5f5f7]">GPT-6.3 Astra 重建网球三维运动轨迹</h3>
          <div className="mb-3 font-mono text-[11.5px] text-[#9a9aa3]">
            发布：2026-12 · 输入：单机位视频 + 声学 · 署名：OpenAI
          </div>
          <p className="mb-3 text-[14px] leading-7 text-[#d2d2d7]">
            针对一段单机位合成网球对拉视频，模型结合画面像素与击球声、弹地声时间锚点，推算出球的三维轨迹、越网高度透视图与落点俯视图。
          </p>
          <p className="text-[13px] leading-6 text-[#9a9aa3]">
            说明：演示结果属于多模态推理估算与可视化重建，并非专业多机位物理测量鹰眼系统，重点展示同步理解“画面—声音—空间物理”的能力。
          </p>
        </div>
      </SpotlightCard>

      <SpotlightCard className="flex flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#0b0b0d] md:flex-row">
        <div className="flex flex-1 flex-col justify-center p-6 sm:p-7">
          <span className="mb-2.5 inline-block self-start rounded-full border border-[#7ab3ff]/25 bg-[#7ab3ff]/10 px-2.5 py-0.5 text-xs font-medium text-[#7ab3ff]">
            自主智能体 · Google Gemini Agent
          </span>
          <h3 className="mb-1.5 text-xl font-semibold text-[#f5f5f7]">Gemini Agent：把多步操作交给随身智能体</h3>
          <div className="mb-3 font-mono text-[11.5px] text-[#9a9aa3]">
            形态：跨应用自主智能体 · 署名：Google DeepMind
          </div>
          <p className="mb-3 text-[14px] leading-7 text-[#d2d2d7]">
            AI 不再局限于“你问一句、我答一句”的聊天框，而能拆解自然语言目标，自主串联多个应用和步骤完成检索、比对与执行。
          </p>
          <p className="text-[13px] leading-6 text-[#9a9aa3]">
            科学意义：展示了基础模型从单一文本生成向长程规划与工具协同演进的技术趋势。
          </p>
        </div>
        <div className="min-h-[240px] w-full shrink-0 bg-black md:w-[44%]">
          <video
            src="/assets/lab/Gemini智能体演示.mp4"
            poster="/assets/lab/Gemini智能体封面.jpg"
            controls
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        </div>
      </SpotlightCard>

      <BookmarkNav
        title="科学展厅"
        items={QUICK_JUMP}
        extraLinks={[
          { href: "/", label: "探索大厅 →" },
          { href: "/chronicle", label: "深空编年史 →" },
          { href: "/models", label: "AI 选型台 →" },
          { href: "#", label: "回到顶部 ↑" },
        ]}
      />
    </main>
  );
}
