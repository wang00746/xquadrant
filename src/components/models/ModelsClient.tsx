"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, ExternalLink, KeyRound, Sparkles } from "lucide-react";
import { TASK_RECOMMENDATIONS, type AIModel } from "@/lib/seed-data";
import { BlurText } from "@/components/motion/BlurText";
import { BorderBeam } from "@/components/motion/BorderBeam";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { AnimatedCopyButton } from "@/components/motion/AnimatedCopyButton";
import { BookmarkNav } from "@/components/layout/BookmarkNav";
import { ModelDetailModal } from "@/components/models/ModelDetailModal";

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
  initialModelA,
  initialModelB,
}: {
  initialModels: AIModel[];
  aiProxyConfigured: boolean;
  initialModelA?: string;
  initialModelB?: string;
}) {
  const validA = initialModels.some((m) => m.id === initialModelA)
    ? initialModelA!
    : initialModels[3]?.id || initialModels[0]?.id || "deepseek";
  const defaultB = validA === "gemini" ? initialModels[3]?.id || "deepseek" : initialModels[0]?.id || "gemini";
  const validB = initialModels.some((m) => m.id === initialModelB) ? initialModelB! : defaultB;

  const [modelAId, setModelAId] = useState(validA);
  const [modelBId, setModelBId] = useState(validB);
  const [capFilter, setCapFilter] = useState<"all" | "opensource" | "multimodal" | "coding" | "voice">("all");
  const [detailModel, setDetailModel] = useState<AIModel | null>(null);

  const modelA = initialModels.find((m) => m.id === modelAId) || initialModels[0];
  const modelB = initialModels.find((m) => m.id === modelBId) || initialModels[1] || initialModels[0];

  const loadPairToCompare = (ids: string[]) => {
    if (ids[0]) setModelAId(ids[0]);
    if (ids[1]) setModelBId(ids[1]);
    document.getElementById("compare-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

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
  const [configOpen, setConfigOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const hasValidKey = aiProxyConfigured || Boolean(apiKey.trim() && baseUrl.trim());

  const runAsk = async (textToAsk?: string) => {
    const q = (textToAsk ?? prompt).trim();
    if (!q) return;
    if (textToAsk) setPrompt(textToAsk);

    if (!hasValidKey) {
      setConfigOpen(true);
      setMeta("需填入 API Key");
      setReply("此对话区仅直连真实大模型，不生成假回复。请在下方填入你自己的兼容 API Key（仅用于当前会话，不保存），然后再次发送。");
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
            a: <span className="font-mono text-[13px] text-[#f5f5f7]">{modelA.flagshipSeries}</span>,
            b: <span className="font-mono text-[13px] text-[#f5f5f7]">{modelB.flagshipSeries}</span>,
          },
          { label: "权重与生态", a: modelA.eco, b: modelB.eco },
          {
            label: "官方上下文",
            a: <span className="font-mono text-[13px] text-[#e8c589]">{modelA.contextWindow}</span>,
            b: <span className="font-mono text-[13px] text-[#e8c589]">{modelB.contextWindow}</span>,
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
                className="inline-flex items-center gap-1 font-medium text-[#7ab3ff] no-underline hover:underline"
              >
                直达官网 <ExternalLink className="h-3 w-3" />
              </a>
            ),
            b: (
              <a
                href={modelB.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#e8c589] no-underline hover:underline"
              >
                直达官网 <ExternalLink className="h-3 w-3" />
              </a>
            ),
          },
        ]
      : [];

  return (
    <main className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-5 sm:py-7">
      <section className="uq-panel mb-6 px-6 py-7 sm:px-9">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#e8c589]/25 bg-[#e8c589]/[0.08] px-3 py-1 font-mono text-[11px] tracking-wider text-[#e8c589]">
          AI WORKBENCH · SPECS &amp; COMPARE
        </div>
        <BlurText text="AI 选型台 · 真实规格与直达对比" className="mb-2 text-[26px] font-semibold text-[#f5f5f7] sm:text-[30px]" />
        <p className="max-w-[740px] text-[14.5px] leading-7 text-[#9a9aa3]">
          不打主观分数、不造虚假回复。按各厂商公开文档整理代表系列、权重协议与上下文参数，帮普通人直接挑到趁手的那一个。
        </p>
      </section>

      {/* 新增：面向无 API Key 访客的「按常见任务直达」实用推荐 */}
      <section id="task-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-[#e8c589]" />
            <h2 className="text-xl font-semibold text-[#f5f5f7]">不知道选哪个？按常见任务直达</h2>
          </div>
          <span className="text-xs text-[#787882]">无需 API Key，点击即可载入对比</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {TASK_RECOMMENDATIONS.map((task) => {
            const picked = task.recommendedIds
              .map((id) => initialModels.find((m) => m.id === id))
              .filter(Boolean) as AIModel[];
            return (
              <SpotlightCard
                key={task.id}
                className="flex flex-col rounded-[18px] border border-white/[0.08] bg-[#121215] p-5"
              >
                <h3 className="mb-1 text-[16.5px] font-semibold text-[#f5f5f7]">{task.title}</h3>
                <p className="mb-3.5 text-[13px] leading-6 text-[#9a9aa3]">{task.desc}</p>

                <div className="mb-3.5 flex flex-wrap gap-2">
                  {picked.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setDetailModel(m)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-[#1a1a1f] px-3 py-1 text-xs font-medium text-[#f5f5f7] hover:border-[#e8c589]/40 hover:text-[#e8c589]"
                    >
                      <img src={m.icon} alt="" className={`h-3.5 w-3.5 object-contain ${iconClass(m.iconClass)}`} />
                      {m.name}
                    </button>
                  ))}
                </div>

                <p className="mb-4 flex-1 text-[13px] leading-6 text-[#b4b4bd]">{task.reason}</p>

                <div className="flex items-center justify-between border-t border-white/[0.08] pt-3">
                  <button
                    type="button"
                    onClick={() => loadPairToCompare(task.recommendedIds)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#e8c589] hover:text-[#f3d7a5]"
                  >
                    载入前两款到对比表
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* 板块 1：双模型真实规格对比 */}
      {modelA && modelB && (
        <section id="compare-section" className="uq-panel mb-6 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[#f5f5f7]">双模型真实规格对比</h2>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-[13px] font-medium text-[#9a9aa3]">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#7ab3ff]" />
                <select
                  aria-label="选择模型 A"
                  value={modelAId}
                  onChange={(e) => setModelAId(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#070709] px-3 py-1.5 text-[13px] text-[#f5f5f7] outline-none focus:border-[#e8c589]/45"
                >
                  {initialModels.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}（{m.vendor}）
                    </option>
                  ))}
                </select>
              </label>
              <span className="font-mono text-xs text-[#787882]">VS</span>
              <label className="flex items-center gap-2 text-[13px] font-medium text-[#9a9aa3]">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#e8c589]" />
                <select
                  aria-label="选择模型 B"
                  value={modelBId}
                  onChange={(e) => setModelBId(e.target.value)}
                  className="rounded-xl border border-white/15 bg-[#070709] px-3 py-1.5 text-[13px] text-[#f5f5f7] outline-none focus:border-[#e8c589]/45"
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

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d10]">
            <BorderBeam />
            <div className="overflow-x-auto">
              <div className="min-w-[600px]">
                <div className="grid grid-cols-[120px_1fr_1fr] items-center gap-4 border-b border-white/[0.08] bg-[#070709] px-5 py-4">
                  <span className="text-xs font-semibold tracking-wider text-[#787882]">参数项</span>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7ab3ff]/25 bg-[#7ab3ff]/10">
                      <img src={modelA.icon} alt={modelA.name} className={`h-5 w-5 object-contain ${iconClass(modelA.iconClass)}`} />
                    </div>
                    <strong className="text-[15px] text-[#f5f5f7]">{modelA.name}</strong>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#e8c589]/25 bg-[#e8c589]/10">
                      <img src={modelB.icon} alt={modelB.name} className={`h-5 w-5 object-contain ${iconClass(modelB.iconClass)}`} />
                    </div>
                    <strong className="text-[15px] text-[#f5f5f7]">{modelB.name}</strong>
                  </div>
                </div>

                {compareRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-[120px_1fr_1fr] items-start gap-4 border-b border-white/[0.06] px-5 py-3.5 text-[13.5px] last:border-b-0 hover:bg-white/[0.02]"
                  >
                    <span className="text-xs font-medium text-[#787882]">{row.label}</span>
                    <div className="leading-6 text-[#d2d2d7]">{row.a}</div>
                    <div className="leading-6 text-[#d2d2d7]">{row.b}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 板块 2：按真实特性筛选（点击卡片可开深度档案弹窗） */}
      <section id="wizard-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">按真实特性筛选</h2>
          <SpringTabs layoutId="models-cap-tabs" options={CAPABILITY_TABS} value={capFilter} onChange={setCapFilter} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredModels.map((m) => (
            <SpotlightCard
              key={m.id}
              role="button"
              tabIndex={0}
              onClick={() => setDetailModel(m)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setDetailModel(m);
                }
              }}
              className="flex cursor-pointer flex-col rounded-[18px] border border-white/[0.09] bg-[#121215] p-5 transition-colors hover:border-[#e8c589]/35"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#1a1a1f]">
                  <img src={m.icon} alt={m.name} className={`h-5 w-5 object-contain ${iconClass(m.iconClass)}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-semibold text-[#f5f5f7]">{m.name}</h3>
                  <span className="block text-xs text-[#9a9aa3]">{m.vendor}</span>
                </div>
              </div>
              <div className="mb-3 flex flex-wrap gap-1.5">
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[11px] text-[#d2d2d7]">
                  {m.flagshipSeries}
                </span>
                <span className="rounded-full border border-[#e8c589]/25 bg-[#e8c589]/[0.08] px-2.5 py-0.5 font-mono text-[11px] text-[#e8c589]">
                  {m.contextWindow}
                </span>
              </div>
              <p className="mb-4 flex-1 text-[13px] leading-6 text-[#b4b4bd]">{m.tip}</p>
              <div
                className="flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-xs text-[#787882]">{m.eco}</span>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-xs font-medium text-[#e8c589] no-underline hover:underline"
                >
                  官网 ↗
                </a>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* 板块 3：主流 AI 真实规格速查表（修复 7 列挤压成单字竖排与右侧裁切 Bug） */}
      <section id="matrix-section" className="uq-panel mb-6 p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#f5f5f7]">主流 AI 真实规格速查表</h2>
          <span className="text-xs text-[#787882]">窄屏可左右滑动查看全部 7 列</span>
        </div>

        <div className="-mx-2 overflow-x-auto px-2">
          <table className="w-full min-w-[880px] table-fixed border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-white/10 bg-[#070709] text-left text-xs text-[#787882]">
                <th className="w-[150px] px-3 py-3 font-semibold">模型与厂商</th>
                <th className="w-[130px] px-3 py-3 font-semibold">代表系列</th>
                <th className="w-[138px] px-3 py-3 font-semibold">权重与生态</th>
                <th className="w-[104px] px-3 py-3 font-semibold">官方上下文</th>
                <th className="w-[132px] px-3 py-3 font-semibold">原生模态</th>
                <th className="w-[210px] px-3 py-3 font-semibold">核心专长</th>
                <th className="w-[74px] px-3 py-3 text-right font-semibold">官网</th>
              </tr>
            </thead>
            <tbody>
              {initialModels.map((m) => (
                <tr
                  key={m.id}
                  onClick={() => setDetailModel(m)}
                  className="cursor-pointer border-b border-white/[0.06] transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-3 py-3.5 align-top">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={m.icon}
                        alt={m.name}
                        className={`h-6 w-6 shrink-0 object-contain ${iconClass(m.iconClass)}`}
                      />
                      <div className="min-w-0">
                        <strong className="block truncate text-[#f5f5f7]">{m.name}</strong>
                        <span className="block truncate text-[11.5px] text-[#787882]">{m.vendor}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 align-top font-mono text-[12px] leading-5 text-[#d2d2d7]">
                    {m.flagshipSeries}
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <span className="inline-block rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11.5px] leading-5 text-[#d2d2d7]">
                      {m.eco}
                    </span>
                  </td>
                  <td className="px-3 py-3.5 align-top font-mono text-[12px] leading-5 text-[#e8c589]">
                    {m.contextWindow}
                  </td>
                  <td className="px-3 py-3.5 align-top text-[12px] leading-5 text-[#9a9aa3]">
                    {m.modalities}
                  </td>
                  <td className="px-3 py-3.5 align-top text-[12.5px] leading-5 text-[#b4b4bd]">
                    {m.strength}
                  </td>
                  <td className="px-3 py-3.5 text-right align-top" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={m.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="whitespace-nowrap text-[12px] font-medium text-[#e8c589] no-underline hover:underline"
                    >
                      官网 ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 板块 4：进阶 · 自备 API Key 真实对话（明确标注为进阶功能，不劝退普通访客） */}
      <section id="chat-section" className="uq-panel p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-semibold text-[#f5f5f7]">进阶：自备 API Key 真实对话</h2>
            <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#9a9aa3]">
              可选工具
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs ${
              connected || hasValidKey
                ? "border-[#34d399]/30 bg-[#34d399]/10 text-[#34d399]"
                : "border-white/12 bg-white/[0.04] text-[#9a9aa3]"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                connected || hasValidKey ? "live-pulse bg-[#34d399]" : "bg-[#787882]"
              }`}
            />
            {aiProxyConfigured
              ? "LIVE · 已连接服务端模型"
              : apiKey.trim()
                ? `已连接 · ${modelName || "自定义"}`
                : "仅直连真实模型"}
          </span>
        </div>

        <p className="mb-4 text-[13.5px] text-[#9a9aa3]">
          没有 API Key 也没关系——上方「按常见任务直达」与「规格速查表」已经足够完成选型；如果你手头有 DeepSeek、通义千问等兼容 Key，可以在这里直接实测提问（密钥仅在当前会话生效，不会保存）。
        </p>

        <div className="mb-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q.short}
              type="button"
              onClick={() => void runAsk(q.full)}
              className="cursor-pointer rounded-full border border-white/10 bg-[#121215] px-3.5 py-1.5 text-xs font-medium text-[#d2d2d7] transition-colors hover:border-[#e8c589]/40 hover:text-[#e8c589]"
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
            className="min-w-0 flex-1 rounded-full border border-white/15 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/45"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-full bg-[#e8c589] px-6 py-2.5 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5] active:scale-95"
          >
            发送提问
          </button>
        </form>

        {reply && (
          <div className="mb-4 flex min-h-[110px] flex-col rounded-2xl border border-white/[0.09] bg-[#121215] p-4">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
              <strong className="flex items-center gap-2 text-[13px] text-[#f5f5f7]">
                <span className="h-2 w-2 rounded-full bg-[#e8c589]" />
                模型回复
              </strong>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#787882]">{meta}</span>
                <AnimatedCopyButton text={reply} />
              </div>
            </div>
            <div className="whitespace-pre-wrap text-[13.5px] leading-7 text-[#d2d2d7]">{reply}</div>
          </div>
        )}

        <details
          open={configOpen}
          onToggle={(e) => setConfigOpen((e.currentTarget as HTMLDetailsElement).open)}
          className="rounded-2xl border border-white/10 bg-[#070709] p-4"
        >
          <summary className="flex cursor-pointer select-none items-center gap-2 text-[13px] font-medium text-[#e8c589]">
            <KeyRound className="h-3.5 w-3.5" />
            展开自定义 API 配置（仅当前会话有效，不保存你的密钥）
          </summary>
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs text-[#9a9aa3]">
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
                className="rounded-lg border border-white/14 bg-[#121215] px-3 py-2 font-mono text-[13px] text-[#f5f5f7]"
              >
                <option value="deepseek">DeepSeek API</option>
                <option value="qwen">通义千问（DashScope 兼容）</option>
                <option value="kimi">Kimi（Moonshot API）</option>
                <option value="glm">智谱 GLM（BigModel API）</option>
                <option value="openai">OpenAI / 自定义兼容接口</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#9a9aa3]">
              Base URL
              <input
                type="text"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://api.deepseek.com/v1"
                className="rounded-lg border border-white/14 bg-[#121215] px-3 py-2 font-mono text-[13px] text-[#f5f5f7]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#9a9aa3]">
              模型 ID
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder="deepseek-chat"
                className="rounded-lg border border-white/14 bg-[#121215] px-3 py-2 font-mono text-[13px] text-[#f5f5f7]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#9a9aa3]">
              API Key
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="rounded-lg border border-white/14 bg-[#121215] px-3 py-2 font-mono text-[13px] text-[#f5f5f7]"
              />
            </label>
          </div>
        </details>
      </section>

      <ModelDetailModal
        model={detailModel}
        onClose={() => setDetailModel(null)}
        showCompareLink={false}
        onPickCompare={(id) => {
          setModelAId(id);
          document.getElementById("compare-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      <BookmarkNav
        title="AI 选型台"
        items={[
          { href: "#task-section", label: "按任务直达" },
          { href: "#compare-section", label: "真实规格对比" },
          { href: "#wizard-section", label: "按特性筛选" },
          { href: "#matrix-section", label: "规格速查表" },
          { href: "#chat-section", label: "自备 Key 对话" },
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
