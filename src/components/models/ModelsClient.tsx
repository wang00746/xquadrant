"use client";

import { useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { ExternalLink, KeyRound } from "lucide-react";
import type { AIModel } from "@/lib/seed-data";
import { BlurText } from "@/components/motion/BlurText";
import { BorderBeam } from "@/components/motion/BorderBeam";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { AnimatedCopyButton } from "@/components/motion/AnimatedCopyButton";
import { BookmarkNav } from "@/components/layout/BookmarkNav";

const QUICK_PROMPTS = [
  { short: "韦伯望远镜为什么镀金？", full: "为什么韦伯空间望远镜的镜面要镀上一层金？请用通俗的话解释。" },
  { short: "Python 列表与元组区别", full: "请简要说明 Python 中列表（list）与元组（tuple）的核心区别与适用场景。" },
  { short: "火星基地 3 大难题", full: "如果要在火星上建立长期人类基地，最先需要解决哪三个工程难题？" },
  { short: "旅行者 1 号 1 光日意义", full: "旅行者 1 号距地球突破 1 光日，对深空通信和探测任务意味着什么？" },
];

const API_PRESETS: Record<string, { url: string; model: string }> = {
  deepseek: { url: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  qwen: { url: "https://dashscope.aliyuncs.com/compatible-mode/v1", model: "qwen-plus" },
  kimi: { url: "https://api.moonshot.cn/v1", model: "moonshot-v1-8k" },
  glm: { url: "https://open.bigmodel.cn/api/paas/v4", model: "glm-4-flash" },
  openai: { url: "https://api.openai.com/v1", model: "gpt-4o-mini" },
};

const CAPABILITY_TABS = [
  { key: "all" as const, label: "全部模型" },
  { key: "opensource" as const, label: "开放权重" },
  { key: "multimodal" as const, label: "原生多模态" },
  { key: "coding" as const, label: "代码与推理" },
  { key: "voice" as const, label: "中文与语音" },
];

function iconClass(cls: string) {
  if (cls === "is-invert") return "ai-icon-invert";
  if (cls === "is-bright") return "ai-icon-bright";
  if (cls === "is-round") return "rounded-full object-cover";
  return "";
}

export function ModelsClient({
  initialModels,
  aiProxyConfigured,
}: {
  initialModels: AIModel[];
  aiProxyConfigured: boolean;
}) {
  const [modelAId, setModelAId] = useState(initialModels[3]?.id || initialModels[0]?.id || "deepseek");
  const [modelBId, setModelBId] = useState(initialModels[0]?.id || "gemini");
  const [capFilter, setCapFilter] = useState<"all" | "opensource" | "multimodal" | "coding" | "voice">("all");

  const modelA = initialModels.find((m) => m.id === modelAId) || initialModels[0];
  const modelB = initialModels.find((m) => m.id === modelBId) || initialModels[1] || initialModels[0];

  // 按客观特性筛选
  const filteredModels =
    capFilter === "all"
      ? initialModels
      : initialModels.filter((m) => {
          if (capFilter === "coding") {
            return m.capabilities.includes("coding") || m.capabilities.includes("reasoning");
          }
          return m.capabilities.includes(capFilter);
        });

  // 真实 API 对话（绝无假回复兜底）
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [meta, setMeta] = useState(aiProxyConfigured ? "就绪" : "待配置 API Key");
  const [preset, setPreset] = useState("deepseek");
  const [baseUrl, setBaseUrl] = useState(API_PRESETS.deepseek.url);
  const [modelName, setModelName] = useState(API_PRESETS.deepseek.model);
  const [apiKey, setApiKey] = useState("");
  const [connected, setConnected] = useState(aiProxyConfigured);
  const [configOpen, setConfigOpen] = useState(!aiProxyConfigured);

  const abortRef = useRef<AbortController | null>(null);

  const hasValidKey = aiProxyConfigured || Boolean(apiKey.trim() && baseUrl.trim());

  const runAsk = async (textToAsk?: string) => {
    const q = (textToAsk ?? prompt).trim();
    if (!q) return;
    if (textToAsk) setPrompt(textToAsk);

    if (!hasValidKey) {
      setConfigOpen(true);
      setMeta("需填入 API Key");
      setReply("请先在下方填入你自己的兼容 API Key（仅用于当前会话，不保存），然后再次点击发送。");
      return;
    }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setReply("");
    setMeta("请求中…");

    try {
      const useByok = Boolean(apiKey.trim() && baseUrl.trim());
      const res = await fetch("/api/chat", {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: q,
          byok: useByok ? { baseUrl: baseUrl.trim(), model: modelName.trim(), apiKey: apiKey.trim() } : undefined,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        setReply(errText || `请求失败（HTTP ${res.status}）`);
        setMeta("调用失败");
        return;
      }

      if (!res.body) {
        const full = await res.text();
        setReply(full);
        setMeta("已完成");
        return;
      }

      setConnected(true);
      setMeta("生成中…");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setReply(acc);
      }
      setMeta("已完成");
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setReply("请求中断，请检查网络连通性、Base URL 或 API Key 是否正确。");
      setMeta("请求异常");
    }
  };

  const compareRows: Array<{ label: string; a: React.ReactNode; b: React.ReactNode }> =
    modelA && modelB
      ? [
          { label: "研发机构", a: modelA.vendor, b: modelB.vendor },
          {
            label: "代表系列",
            a: <span className="font-mono text-[13px] text-[#f5f7fb]">{modelA.flagshipSeries}</span>,
            b: <span className="font-mono text-[13px] text-[#f5f7fb]">{modelB.flagshipSeries}</span>,
          },
          { label: "权重与生态", a: modelA.eco, b: modelB.eco },
          {
            label: "官方上下文",
            a: <span className="font-mono text-[13px] text-[#2dd4bf]">{modelA.contextWindow}</span>,
            b: <span className="font-mono text-[13px] text-[#2dd4bf]">{modelB.contextWindow}</span>,
          },
          { label: "原生模态", a: modelA.modalities, b: modelB.modalities },
          { label: "核心专长", a: modelA.strength, b: modelB.strength },
          { label: "适用场景", a: modelA.tip, b: modelB.tip },
          {
            label: "官方入口",
            a: (
              <a
                href={modelA.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#8ab4ff] no-underline hover:underline"
              >
                直达官网 <ExternalLink className="h-3 w-3" />
              </a>
            ),
            b: (
              <a
                href={modelB.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#2dd4bf] no-underline hover:underline"
              >
                直达官网 <ExternalLink className="h-3 w-3" />
              </a>
            ),
          },
        ]
      : [];

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 py-7">
      <section className="uq-panel mb-6 bg-gradient-to-br from-[#10192a]/92 to-[#0e131e]/92 px-7 py-7 sm:px-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2dd4bf]/30 bg-[#2dd4bf]/[0.09] px-3 py-1 font-mono text-xs tracking-wider text-[#2dd4bf]">
          AI WORKBENCH · SPECS &amp; COMPARE
        </div>
        <BlurText text="AI 选型台 · 真实规格对比与对话" className="mb-2 text-[28px] font-bold text-[#f5f7fb]" />
        <p className="max-w-[760px] text-[14.5px] text-[#98a6be]">
          基于各厂商公开文档整理代表系列、权重协议、上下文窗口与原生模态，不做主观打分，按客观参数选型。
        </p>
      </section>

      {/* 板块 1：双模型真实规格对比 */}
      {modelA && modelB && (
        <section id="compare-section" className="uq-panel mb-6 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#f5f7fb]">双模型真实规格对比</h2>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[13px] font-bold text-[#98a6be]">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#58a6ff]" />
                <select
                  aria-label="选择模型 A"
                  value={modelAId}
                  onChange={(e) => setModelAId(e.target.value)}
                  className="rounded-xl border border-[#8ab4ff]/25 bg-[#090d14] px-3 py-1.5 text-[13.5px] text-[#f5f7fb] outline-none focus:border-[#8ab4ff]"
                >
                  {initialModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}（{m.vendor}）
                    </option>
                  ))}
                </select>
              </label>
              <span className="font-mono text-xs text-[#677792]">VS</span>
              <label className="flex items-center gap-2 text-[13px] font-bold text-[#98a6be]">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#2dd4bf]" />
                <select
                  aria-label="选择模型 B"
                  value={modelBId}
                  onChange={(e) => setModelBId(e.target.value)}
                  className="rounded-xl border border-[#8ab4ff]/25 bg-[#090d14] px-3 py-1.5 text-[13.5px] text-[#f5f7fb] outline-none focus:border-[#8ab4ff]"
                >
                  {initialModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}（{m.vendor}）
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101621]">
            <BorderBeam />
            <div className="overflow-x-auto">
              <div className="min-w-[600px]">
                {/* 表头 */}
                <div className="grid grid-cols-[120px_1fr_1fr] items-center gap-4 border-b border-white/[0.08] bg-[#0b0f17] px-5 py-4">
                  <span className="text-xs font-bold tracking-wider text-[#8696b0]">参数项</span>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#58a6ff]/25 bg-[#58a6ff]/10">
                      <img src={modelA.icon} alt={modelA.name} className={`h-5 w-5 object-contain ${iconClass(modelA.iconClass)}`} />
                    </div>
                    <strong className="text-[15px] text-[#f5f7fb]">{modelA.name}</strong>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#2dd4bf]/25 bg-[#2dd4bf]/10">
                      <img src={modelB.icon} alt={modelB.name} className={`h-5 w-5 object-contain ${iconClass(modelB.iconClass)}`} />
                    </div>
                    <strong className="text-[15px] text-[#f5f7fb]">{modelB.name}</strong>
                  </div>
                </div>

                {/* 参数行 */}
                {compareRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[120px_1fr_1fr] items-start gap-4 border-b border-white/[0.06] px-5 py-3.5 text-[13.5px] last:border-b-0 hover:bg-white/[0.02]"
                  >
                    <span className="text-xs font-bold text-[#8696b0]">{row.label}</span>
                    <div className="leading-6 text-[#d8e0ee]">{row.a}</div>
                    <div className="leading-6 text-[#d8e0ee]">{row.b}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 板块 2：按真实特性筛选 */}
      <section id="wizard-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#f5f7fb]">按真实特性筛选</h2>
          <SpringTabs layoutId="models-cap-tabs" options={CAPABILITY_TABS} value={capFilter} onChange={setCapFilter} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredModels.map((m) => (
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
                </div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-[#58a6ff]/25 bg-[#58a6ff]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#8ab4ff]">
                    {m.flagshipSeries}
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[11px] text-[#cbd5e1]">
                    {m.contextWindow}
                  </span>
                </div>
                <p className="mb-4 flex-1 text-[13px] leading-6 text-[#aeb8cc]">{m.tip}</p>
                <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
                  <span className="truncate text-xs text-[#8696b0]">{m.eco}</span>
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 text-xs font-bold text-[#8ab4ff] no-underline hover:underline"
                  >
                    直达官网 ↗
                  </a>
                </div>
              </SpotlightCard>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* 板块 3：真实大模型在线对话（无假回复兜底） */}
      <section id="chat-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-[#f5f7fb]">真实大模型在线对话</h2>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
              connected || hasValidKey
                ? "border-[#2dd4bf]/30 bg-[#2dd4bf]/10 text-[#2dd4bf]"
                : "border-white/15 bg-white/[0.05] text-[#98a6be]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connected || hasValidKey ? "live-pulse bg-[#2dd4bf]" : "bg-[#8696b0]"
              }`}
            />
            {aiProxyConfigured
              ? "LIVE · 已连接服务端模型"
              : apiKey.trim()
                ? `已连接自定义 API · ${modelName || "自定义"}`
                : "需配置 API Key"}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q.short}
              type="button"
              onClick={() => void runAsk(q.full)}
              className="cursor-pointer rounded-full border border-white/12 bg-[#151c29] px-3.5 py-1.5 text-[13px] font-bold text-[#98a6be] transition-colors hover:border-[#8ab4ff]/40 hover:text-white"
            >
              {q.short}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runAsk();
          }}
          className="mb-4 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={hasValidKey ? "输入你想提问的问题…" : "填入下方 API Key 后即可发起真实提问…"}
            className="min-w-0 flex-1 rounded-full border border-[#8ab4ff]/25 bg-[#090d14] px-4 py-2.5 text-sm text-[#f5f7fb] outline-none placeholder:text-[#677792] focus:border-[#8ab4ff]"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-[#f5f7fb] px-6 py-2.5 text-sm font-bold text-[#070a0f] hover:bg-white active:scale-95"
          >
            发送提问
          </button>
        </form>

        {reply && (
          <div className="mb-4 flex min-h-[120px] flex-col rounded-2xl border border-white/[0.09] bg-[#151c29] p-4">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
              <strong className="flex items-center gap-2 text-[13px] text-[#f5f7fb]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2dd4bf]" />
                模型回复
              </strong>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#8696b0]">{meta}</span>
                <AnimatedCopyButton text={reply} />
              </div>
            </div>
            <div className="whitespace-pre-wrap text-[13.5px] leading-7 text-[#d8e0ee]">{reply}</div>
          </div>
        )}

        <details
          open={configOpen}
          onToggle={(e) => setConfigOpen((e.currentTarget as HTMLDetailsElement).open)}
          className="rounded-2xl border border-[#8ab4ff]/20 bg-[#0a0f18] p-4"
        >
          <summary className="flex cursor-pointer select-none items-center gap-2 text-[13px] font-bold text-[#8ab4ff]">
            <KeyRound className="h-3.5 w-3.5" />
            自定义模型 API 配置（仅当前会话有效，不保存你的密钥）
          </summary>
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-[#98a6be]">
              接口预设
              <select
                value={preset}
                onChange={(e) => {
                  const p = e.target.value;
                  setPreset(p);
                  if (API_PRESETS[p]) {
                    setBaseUrl(API_PRESETS[p].url);
                    setModelName(API_PRESETS[p].model);
                  }
                }}
                className="rounded-lg border border-[#8ab4ff]/20 bg-[#101621] px-3 py-2 font-mono text-[13px] text-[#f5f7fb]"
              >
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
              API Key
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="rounded-lg border border-[#8ab4ff]/20 bg-[#101621] px-3 py-2 font-mono text-[13px] text-[#f5f7fb]"
              />
            </label>
          </div>
        </details>
      </section>

      {/* 板块 4：主流 AI 真实规格速查表 */}
      <section id="matrix-section" className="uq-panel p-6 sm:p-8">
        <h2 className="mb-4 text-xl font-bold text-[#f5f7fb]">主流 AI 真实规格速查表</h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-[13.5px]">
            <thead>
              <tr className="border-b border-[#8ab4ff]/15 bg-[#070a0f]/55 text-left text-xs text-[#8696b0]">
                <th className="px-3.5 py-3">模型名称</th>
                <th className="px-3.5 py-3 whitespace-nowrap">代表系列</th>
                <th className="px-3.5 py-3 whitespace-nowrap">权重与生态</th>
                <th className="px-3.5 py-3 whitespace-nowrap">官方上下文</th>
                <th className="px-3.5 py-3 whitespace-nowrap">原生模态</th>
                <th className="px-3.5 py-3">核心专长</th>
                <th className="px-3.5 py-3 whitespace-nowrap">官网</th>
              </tr>
            </thead>
            <tbody>
              {initialModels.map((m) => (
                <tr key={m.id} className="border-b border-white/[0.06] transition-colors hover:bg-[#8ab4ff]/[0.04]">
                  <td className="px-3.5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={m.icon}
                        alt={m.name}
                        className={`h-6 w-6 shrink-0 object-contain ${iconClass(m.iconClass)}`}
                      />
                      <div className="min-w-0">
                        <strong className="block whitespace-nowrap text-[#f5f7fb]">{m.name}</strong>
                        <span className="block whitespace-nowrap text-xs text-[#8696b0]">{m.vendor}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap font-mono text-[12.5px] text-[#d8e0ee]">
                    {m.flagshipSeries}
                  </td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap">
                    <span className="inline-block rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 text-xs text-[#d4dce8]">
                      {m.eco}
                    </span>
                  </td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap font-mono text-[12.5px] text-[#2dd4bf]">
                    {m.contextWindow}
                  </td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap text-[12.5px] text-[#aeb8cc]">{m.modalities}</td>
                  <td className="px-3.5 py-3.5 text-[#aeb8cc]">{m.strength}</td>
                  <td className="px-3.5 py-3.5 whitespace-nowrap">
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#8ab4ff] no-underline hover:underline"
                    >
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
          { href: "#compare-section", label: "真实规格对比" },
          { href: "#wizard-section", label: "按特性筛选" },
          { href: "#chat-section", label: "真实 API 对话" },
          { href: "#matrix-section", label: "规格速查表" },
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
