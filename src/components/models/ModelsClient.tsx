"use client";

import { useEffect, useRef, useState } from "react";
import BezierEasing from "bezier-easing";
import { AnimatePresence } from "motion/react";
import { RADAR_DIMS, type AIModel } from "@/lib/seed-data";
import { BlurText } from "@/components/motion/BlurText";
import { BorderBeam } from "@/components/motion/BorderBeam";
import { MotionNumber } from "@/components/motion/MotionNumber";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { AnimatedCopyButton } from "@/components/motion/AnimatedCopyButton";
import { BookmarkNav } from "@/components/layout/BookmarkNav";

const APPLE_EASE = BezierEasing(0.16, 1, 0.3, 1);

const QUICK_PROMPTS = [
  { short: "韦伯为何镀金？", full: "用通俗的话解释一下韦伯望远镜为什么用镀金镜片？" },
  { short: "期末复习计划", full: "帮我写一个 3 天的期末复习计划，重点是物理和编程。" },
  { short: "Python 列表 vs 元组", full: "对比 Python 列表和元组的区别，并给一个简单示例。" },
  { short: "火星生存难题", full: "人类如果移居火星，最先要解决哪 3 个物理生存难题？" },
];

const WIZARD_SCENES = [
  { key: "coding", label: "代码与工程架构" },
  { key: "reasoning", label: "数学与物理推导" },
  { key: "longdoc", label: "精读长篇 PDF 论文" },
  { key: "voice", label: "语音学习与日常对话" },
  { key: "multimodal", label: "图文音视频多模态" },
  { key: "opensource", label: "国产自主与开源生态" },
];

const API_PRESETS: Record<string, { url: string; model: string }> = {
  demo: { url: "", model: "" },
  deepseek: { url: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  qwen: { url: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-plus" },
  kimi: { url: "https://api.moonshot.cn/v1", model: "moonshot-v1-8k" },
  glm: { url: "https://open.bigmodel.cn/api/paas/v4", model: "glm-4-flash" },
  openai: { url: "https://api.openai.com/v1", model: "gpt-4o-mini" },
};

function polarPoint(cx: number, cy: number, r: number, idx: number, total: number) {
  const angle = (Math.PI * 2 * idx) / total - Math.PI / 2;
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

function scoresToPoints(scores: number[], cx: number, cy: number, maxR: number): string {
  return scores
    .map((s, i) => {
      const p = polarPoint(cx, cy, maxR * (s / 100), i, RADAR_DIMS.length);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");
}

function iconClass(cls: string) {
  if (cls === "is-invert") return "ai-icon-invert";
  if (cls === "is-bright") return "ai-icon-bright";
  if (cls === "is-round") return "ai-icon-round";
  return "";
}

export function ModelsClient({
  initialModels,
  aiProxyConfigured,
}: {
  initialModels: AIModel[];
  aiProxyConfigured: boolean;
}) {
  const defaultA = initialModels.find((m) => m.id === "deepseek")?.id || initialModels[0]?.id || "";
  const defaultB = initialModels.find((m) => m.id === "spark")?.id || initialModels[1]?.id || "";

  const [idA, setIdA] = useState(defaultA);
  const [idB, setIdB] = useState(defaultB);

  const modelA = initialModels.find((m) => m.id === idA) || initialModels[0];
  const modelB = initialModels.find((m) => m.id === idB) || initialModels[1] || initialModels[0];

  // 原装 bezier-easing 逐帧插值雷达顶点
  const [animA, setAnimA] = useState<number[]>(modelA ? modelA.scores : [85, 85, 85, 85, 85, 85]);
  const [animB, setAnimB] = useState<number[]>(modelB ? modelB.scores : [85, 85, 85, 85, 85, 85]);
  const curARef = useRef(animA);
  const curBRef = useRef(animB);

  useEffect(() => {
    if (!modelA || !modelB) return;
    const startA = curARef.current.slice();
    const startB = curBRef.current.slice();
    const targetA = modelA.scores;
    const targetB = modelB.scores;
    const t0 = performance.now();
    const dur = 480;
    let raf = 0;

    const step = (now: number) => {
      const raw = Math.min((now - t0) / dur, 1);
      const p = APPLE_EASE(raw);
      const nextA = targetA.map((v, i) => startA[i] + (v - startA[i]) * p);
      const nextB = targetB.map((v, i) => startB[i] + (v - startB[i]) * p);
      curARef.current = nextA;
      curBRef.current = nextB;
      setAnimA(nextA);
      setAnimB(nextB);
      if (raw < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [modelA, modelB]);

  // 后端流式 AI 对话舱
  const [prompt, setPrompt] = useState("");
  const [replyA, setReplyA] = useState("选择上方快捷问题或输入问题，由后端 /api/chat 流式并排输出对比。");
  const [replyB, setReplyB] = useState("支持服务端环境变量托管 Key 或下方可选 BYOK（后端代理转发，无跨域限制）。");
  const [metaA, setMetaA] = useState("等待提问");
  const [metaB, setMetaB] = useState("等待提问");
  const [chatMode, setChatMode] = useState<"live" | "byok" | "demo">(aiProxyConfigured ? "live" : "demo");

  const [preset, setPreset] = useState("demo");
  const [baseUrl, setBaseUrl] = useState("");
  const [modelName, setModelName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [saveTip, setSaveTip] = useState("开启后，模型 A 将由 Next.js 后端安全转发调用真实 OpenAI 兼容接口。");

  const abortARef = useRef<AbortController | null>(null);
  const abortBRef = useRef<AbortController | null>(null);

  const streamPane = async (
    model: AIModel,
    textPrompt: string,
    setReply: (v: string) => void,
    setMeta: (v: string) => void,
    abortRef: React.MutableRefObject<AbortController | null>,
    allowByok: boolean
  ) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setReply("");
    setMeta("连接后端流…");

    try {
      const useByok = allowByok && preset !== "demo" && baseUrl.trim() && apiKey.trim();
      const res = await fetch("/api/chat", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textPrompt,
          modelId: model.id,
          modelName: model.name,
          modelStrength: model.strength,
          byok: useByok ? { baseUrl: baseUrl.trim(), model: modelName.trim(), apiKey: apiKey.trim() } : undefined,
        }),
      });

      const modeHeader = res.headers.get("X-Chat-Mode") as "live" | "byok" | "demo" | null;
      if (allowByok && modeHeader) setChatMode(modeHeader);

      if (!res.ok) {
        const errText = await res.text();
        setReply(errText || `HTTP ${res.status}`);
        setMeta("调用失败");
        return;
      }

      if (!res.body) {
        const full = await res.text();
        setReply(full);
        setMeta("已完成");
        return;
      }

      setMeta("流式生成中…");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setReply(acc);
      }
      setMeta(modeHeader === "live" ? "服务端 LIVE 完成" : modeHeader === "byok" ? "BYOK 代理完成" : "流式演示完成");
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setReply("请求中断，请检查网络或配置。");
      setMeta("请求异常");
    }
  };

  const runCompare = (textToAsk?: string) => {
    const q = (textToAsk ?? prompt).trim();
    if (!q || !modelA || !modelB) return;
    if (textToAsk) setPrompt(textToAsk);
    void streamPane(modelA, q, setReplyA, setMetaA, abortARef, true);
    void streamPane(modelB, q, setReplyB, setMetaB, abortBRef, false);
  };

  // 场景选型向导
  const [selectedScenes, setSelectedScenes] = useState<string[]>(["coding"]);
  const toggleScene = (key: string) => {
    setSelectedScenes((prev) => {
      if (prev.includes(key)) return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      return [...prev, key];
    });
  };

  const ranked = [...initialModels]
    .map((m) => {
      const avg = Math.round(
        selectedScenes.reduce((sum, key) => sum + (m.sceneScores[key] ?? 72), 0) / Math.max(selectedScenes.length, 1)
      );
      return { model: m, score: avg };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 3);

  const cx = 190;
  const cy = 170;
  const maxR = 112;

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 py-7">
      <section className="uq-panel mb-6 bg-gradient-to-br from-[#10192a]/92 to-[#0e131e]/92 px-7 py-7 sm:px-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/30 bg-[#2dd4bf]/[0.09] px-3 py-1 font-mono text-xs tracking-wider text-[#2dd4bf]">
          AI WORKBENCH · 6-AXIS RADAR &amp; STREAMING PROXY
        </div>
        <BlurText text="AI 选型台 · 六维能力雷达与对话舱" className="mb-2 text-[28px] font-bold text-[#f5f7fb]" />
        <p className="max-w-[780px] text-[14.5px] text-[#98a6be]">
          结合数据库动态模型库、bezier-easing 平滑插值雷达、后端流式对话代理与场景匹配向导，帮你按真实任务快速选型。
        </p>
      </section>

      {/* 六维能力雷达对比器 */}
      {modelA && modelB && (
        <section id="compare-section" className="uq-panel mb-6 p-6 sm:p-8">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#f5f7fb]">双模型六维能力雷达对比器</h2>
            <p className="text-[13px] text-[#98a6be]">注：分值为面向普通同学选型参考的相对定位示意（满分 100），非官方基准跑分</p>
          </div>

          <div className="mb-5 flex flex-wrap items-center gap-3.5">
            <label className="flex items-center gap-2 text-[13px] font-bold text-[#98a6be]">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#58a6ff]" />
              模型 A
              <select
                value={idA}
                onChange={(e) => setIdA(e.target.value)}
                className="rounded-xl border border-[#8ab4ff]/25 bg-[#090d14] px-3 py-2 text-sm text-[#f5f7fb] outline-none focus:border-[#8ab4ff]"
              >
                {initialModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}（{m.vendor}）
                  </option>
                ))}
              </select>
            </label>
            <span className="font-mono text-xs text-[#8696b0]">VS</span>
            <label className="flex items-center gap-2 text-[13px] font-bold text-[#98a6be]">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#2dd4bf]" />
              模型 B
              <select
                value={idB}
                onChange={(e) => setIdB(e.target.value)}
                className="rounded-xl border border-[#8ab4ff]/25 bg-[#090d14] px-3 py-2 text-sm text-[#f5f7fb] outline-none focus:border-[#8ab4ff]"
              >
                {initialModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}（{m.vendor}）
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.15fr]">
            <div className="relative flex items-center justify-center overflow-hidden rounded-[18px] border border-[#8ab4ff]/16 bg-[#080d16] p-4">
              <BorderBeam />
              <svg viewBox="0 0 380 356" className="block h-auto w-full max-w-[390px]" role="img" aria-label="双模型六维雷达图">
                {[0.25, 0.5, 0.75, 1].map((scale) => (
                  <polygon
                    key={scale}
                    points={RADAR_DIMS.map((_, i) => {
                      const p = polarPoint(cx, cy, maxR * scale, i, RADAR_DIMS.length);
                      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                    }).join(" ")}
                    fill="none"
                    stroke="rgba(138, 180, 255, 0.16)"
                    strokeWidth={1}
                  />
                ))}
                {RADAR_DIMS.map((label, i) => {
                  const edge = polarPoint(cx, cy, maxR, i, RADAR_DIMS.length);
                  const lp = polarPoint(cx, cy, maxR + 26, i, RADAR_DIMS.length);
                  return (
                    <g key={label}>
                      <line x1={cx} y1={cy} x2={edge.x} y2={edge.y} stroke="rgba(138,180,255,0.16)" strokeWidth={1} />
                      <text x={lp.x} y={lp.y + 4} fill="#aeb8cc" fontSize={11.5} textAnchor="middle">
                        {label}
                      </text>
                    </g>
                  );
                })}
                <polygon
                  points={scoresToPoints(animA, cx, cy, maxR)}
                  fill="rgba(88,166,255,0.22)"
                  stroke="#58a6ff"
                  strokeWidth={2}
                />
                <polygon
                  points={scoresToPoints(animB, cx, cy, maxR)}
                  fill="rgba(45,212,191,0.2)"
                  stroke="#2dd4bf"
                  strokeWidth={2}
                />
                <circle cx={110} cy={340} r={5} fill="#58a6ff" />
                <text x={122} y={344} fill="#d8e0ee" fontSize={12}>
                  {modelA.name}
                </text>
                <circle cx={220} cy={340} r={5} fill="#2dd4bf" />
                <text x={232} y={344} fill="#d8e0ee" fontSize={12}>
                  {modelB.name}
                </text>
              </svg>
            </div>

            <div className="flex flex-col gap-3">
              {RADAR_DIMS.map((label, i) => (
                <div key={label} className="rounded-xl border border-white/[0.08] bg-[#151c29] px-3.5 py-2.5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <strong className="text-[#f5f7fb]">{label}</strong>
                    <span className="flex gap-3 font-mono">
                      <span className="text-[#8ab4ff]">
                        {modelA.name} <MotionNumber value={modelA.scores[i]} />
                      </span>
                      <span className="text-[#2dd4bf]">
                        {modelB.name} <MotionNumber value={modelB.scores[i]} />
                      </span>
                    </span>
                  </div>
                  <div className="mb-1 h-[5px] overflow-hidden rounded-full bg-[#1f2838]">
                    <div
                      className="h-full origin-left rounded-full bg-[#58a6ff] transition-transform duration-500"
                      style={{ transform: `scaleX(${(modelA.scores[i] / 100).toFixed(3)})` }}
                    />
                  </div>
                  <div className="h-[5px] overflow-hidden rounded-full bg-[#1f2838]">
                    <div
                      className="h-full origin-left rounded-full bg-[#2dd4bf] transition-transform duration-500"
                      style={{ transform: `scaleX(${(modelB.scores[i] / 100).toFixed(3)})` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {[modelA, modelB].map((m, idx) => (
              <div key={m.id} className="rounded-2xl border border-white/[0.08] bg-[#151c29] p-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <strong className="flex items-center gap-2 text-sm text-[#f5f7fb]">
                    <span
                      className={`inline-block h-2.5 w-2.5 rounded-full ${idx === 0 ? "bg-[#58a6ff]" : "bg-[#2dd4bf]"}`}
                    />
                    {m.name} · {m.vendor}
                  </strong>
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#8ab4ff] no-underline hover:underline">
                    官网 ↗
                  </a>
                </div>
                <p className="text-[13px] leading-6 text-[#98a6be]">{m.tip}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 后端流式 AI 对比对话舱 */}
      <section id="chat-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#f5f7fb]">AI 在线体验与流式对比对话舱</h2>
            <p className="text-[13px] text-[#98a6be]">
              所有请求均经由 Next.js 后端 /api/chat 流式转发，安全托管密钥并彻底解决浏览器 CORS 问题
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
              chatMode === "demo"
                ? "border-[#f5b971]/35 bg-[#f5b971]/10 text-[#f5b971]"
                : "border-[#2dd4bf]/30 bg-[#2dd4bf]/10 text-[#2dd4bf]"
            }`}
          >
            <span className={`live-pulse h-1.5 w-1.5 rounded-full ${chatMode === "demo" ? "bg-[#f5b971]" : "bg-[#2dd4bf]"}`} />
            {chatMode === "live"
              ? "LIVE · 服务端托管密钥"
              : chatMode === "byok"
                ? "BYOK · 后端安全代理"
                : "DEMO · 后端流式演示"}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q.short}
              type="button"
              onClick={() => runCompare(q.full)}
              className="cursor-pointer rounded-full border border-white/12 bg-[#151c29] px-3.5 py-1.5 text-[13px] font-bold text-[#98a6be] transition-colors hover:border-[#8ab4ff]/40 hover:text-white"
            >
              {q.short}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCompare();
          }}
          className="mb-4 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="输入任意问题，经后端流式对比模型 A 与模型 B…"
            className="min-w-0 flex-1 rounded-full border border-[#8ab4ff]/25 bg-[#090d14] px-4 py-2.5 text-sm text-[#f5f7fb] outline-none placeholder:text-[#677792] focus:border-[#8ab4ff]"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-[#f5f7fb] px-6 py-2.5 text-sm font-bold text-[#070a0f] hover:bg-white active:scale-95"
          >
            发送对比
          </button>
        </form>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <div className="flex min-h-[160px] flex-col rounded-2xl border border-white/[0.09] bg-[#151c29] p-4">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
              <strong className="flex items-center gap-2 text-[13px] text-[#f5f7fb]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#58a6ff]" />
                {modelA?.name || "模型 A"}
              </strong>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#8696b0]">{metaA}</span>
                <AnimatedCopyButton text={replyA} />
              </div>
            </div>
            <div className="whitespace-pre-wrap text-[13.5px] leading-7 text-[#d8e0ee]">{replyA}</div>
          </div>

          <div className="flex min-h-[160px] flex-col rounded-2xl border border-white/[0.09] bg-[#151c29] p-4">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
              <strong className="flex items-center gap-2 text-[13px] text-[#f5f7fb]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2dd4bf]" />
                {modelB?.name || "模型 B"}
              </strong>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#8696b0]">{metaB}</span>
                <AnimatedCopyButton text={replyB} />
              </div>
            </div>
            <div className="whitespace-pre-wrap text-[13.5px] leading-7 text-[#d8e0ee]">{replyB}</div>
          </div>
        </div>

        <details className="mt-4 rounded-2xl border border-[#8ab4ff]/20 bg-[#0a0f18] p-3.5">
          <summary className="cursor-pointer select-none text-[13px] font-bold text-[#8ab4ff]">
            可选 BYOK 真实大模型 API 配置（经后端安全转发，不存储你的 Key）
          </summary>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-[#98a6be]">
              接口预设
              <select
                value={preset}
                onChange={(e) => {
                  const p = e.target.value;
                  setPreset(p);
                  setBaseUrl(API_PRESETS[p]?.url || "");
                  setModelName(API_PRESETS[p]?.model || "");
                }}
                className="rounded-lg border border-[#8ab4ff]/20 bg-[#101621] px-3 py-2 font-mono text-[13px] text-[#f5f7fb]"
              >
                <option value="demo">演示模式（无需 Key）</option>
                <option value="deepseek">DeepSeek API</option>
                <option value="qwen">通义千问（DashScope 兼容）</option>
                <option value="kimi">Kimi（Moonshot API）</option>
                <option value="glm">智谱 GLM（BigModel API）</option>
                <option value="openai">OpenAI / 自定义兼容接口</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#98a6be]">
              Base URL
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://api.deepseek.com/v1"
                className="rounded-lg border border-[#8ab4ff]/20 bg-[#101621] px-3 py-2 font-mono text-[13px] text-[#f5f7fb]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#98a6be]">
              模型 ID
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="deepseek-chat"
                className="rounded-lg border border-[#8ab4ff]/20 bg-[#101621] px-3 py-2 font-mono text-[13px] text-[#f5f7fb]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#98a6be]">
              API Key（仅在内存用于本次代理）
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="rounded-lg border border-[#8ab4ff]/20 bg-[#101621] px-3 py-2 font-mono text-[13px] text-[#f5f7fb]"
              />
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (preset !== "demo" && baseUrl && apiKey) {
                  setChatMode("byok");
                  setSaveTip("✓ 已就绪：发送提问时模型 A 将经由后端代理调用该真实接口。");
                } else {
                  setChatMode(aiProxyConfigured ? "live" : "demo");
                  setSaveTip("已恢复默认后端模式。");
                }
              }}
              className="cursor-pointer rounded-full border border-[#8ab4ff]/30 px-4 py-1.5 text-xs font-bold text-[#d8e0ee] hover:bg-[#8ab4ff]/15"
            >
              应用配置
            </button>
            <span className="text-xs text-[#8696b0]">{saveTip}</span>
          </div>
        </details>
      </section>

      {/* 交互式场景选型向导（修复 match-badge 绝不换行） */}
      <section id="wizard-section" className="uq-panel mb-6 p-6 sm:p-8">
        <h2 className="mb-1 text-xl font-bold text-[#f5f7fb]">交互式 AI 场景选型向导</h2>
        <p className="mb-4 text-[13px] text-[#98a6be]">点击你最常见的 1 个或多个场景，Top 3 推荐卡片通过 motion layout 丝滑重排</p>

        <div className="mb-5 flex flex-wrap gap-2.5">
          {WIZARD_SCENES.map((s) => {
            const active = selectedScenes.includes(s.key);
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => toggleScene(s.key)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-[13.5px] font-bold transition-colors active:scale-95 ${
                  active
                    ? "border-[#2dd4bf] bg-[#2dd4bf]/15 text-[#2dd4bf]"
                    : "border-white/12 bg-[#151c29] text-[#98a6be] hover:border-[#8ab4ff]/40 hover:text-white"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {ranked.map((entry, idx) => {
              const m = entry.model;
              return (
                <SpotlightCard
                  key={m.id}
                  layout
                  className="flex flex-col rounded-[20px] border border-white/[0.09] bg-[#151c29] p-5"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]">
                      <img src={m.icon} alt={m.name} className={`h-6 w-6 object-contain ${iconClass(m.iconClass)}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-[16px] font-bold text-[#f5f7fb]">{m.name}</h3>
                      <span className="block truncate text-xs text-[#8f9bb3]">{m.vendor}</span>
                    </div>
                    <span className="match-badge">匹配 {entry.score}%</span>
                  </div>
                  <p className="mb-4 flex-1 text-[13px] leading-6 text-[#aeb8cc]">{m.tip}</p>
                  <div className="flex items-center justify-between border-t border-white/[0.08] pt-3">
                    <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-xs text-[#d4dce8]">
                      {idx === 0 ? "首选推荐" : `备选推荐 #${idx + 1}`}
                    </span>
                    <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#8ab4ff] no-underline hover:underline">
                      前往官网 ↗
                    </a>
                  </div>
                </SpotlightCard>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      {/* 全景速查表 */}
      <section id="matrix-section" className="uq-panel p-6 sm:p-8">
        <h2 className="mb-1 text-xl font-bold text-[#f5f7fb]">主流 AI 能力全景速查表</h2>
        <p className="mb-4 text-[13px] text-[#98a6be]">实时同步后端数据库（含当前社区获赞热度）</p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-[#8ab4ff]/15 bg-[#070a0f]/55 text-left text-xs text-[#8696b0]">
                <th className="px-3.5 py-3">模型名称</th>
                <th className="px-3.5 py-3">研发厂商</th>
                <th className="px-3.5 py-3">生态与地区</th>
                <th className="px-3.5 py-3">最擅长场景</th>
                <th className="px-3.5 py-3">获赞</th>
                <th className="px-3.5 py-3">官网</th>
              </tr>
            </thead>
            <tbody>
              {initialModels.map((m) => (
                <tr key={m.id} className="border-b border-white/[0.06] hover:bg-[#8ab4ff]/[0.05]">
                  <td className="px-3.5 py-3">
                    <div className="flex items-center gap-2.5 font-bold text-[#f5f7fb]">
                      <img src={m.icon} alt={m.name} className={`h-5 w-5 object-contain ${iconClass(m.iconClass)}`} />
                      <span>{m.name}</span>
                    </div>
                  </td>
                  <td className="px-3.5 py-3 text-[#d8e0ee]">{m.vendor}</td>
                  <td className="px-3.5 py-3">
                    <span className="rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-xs text-[#d4dce8]">
                      {m.eco}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-[#aeb8cc]">{m.strength}</td>
                  <td className="px-3.5 py-3 font-mono text-xs text-[#2dd4bf]">{m.likesCount}</td>
                  <td className="px-3.5 py-3">
                    <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#8ab4ff] no-underline hover:underline">
                      直达官网 ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <BookmarkNav
        title="AI 选型台"
        items={[
          { href: "#compare-section", label: "六维能力雷达" },
          { href: "#chat-section", label: "在线对话舱" },
          { href: "#wizard-section", label: "场景选型向导" },
          { href: "#matrix-section", label: "全景速查表" },
          { href: "#site-footer", label: "底部导航" },
        ]}
        extraLinks={[
          { href: "/", label: "探索大厅 →" },
          { href: "/lab", label: "科学展厅 →" },
          { href: "/community", label: "观测社区 →" },
          { href: "#", label: "回到顶部 ↑" },
        ]}
      />
    </main>
  );
}
