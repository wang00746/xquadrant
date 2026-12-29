"use client";

import { useCallback, useEffect, useState } from "react";
import { Database, Lock, LogOut, Plus, ShieldCheck, Trash2 } from "lucide-react";
import type { AIModel, ChronicleEvent, CommentItem, ScienceItem } from "@/lib/seed-data";
import { useApp } from "@/components/providers/AppProvider";
import { BlurText } from "@/components/motion/BlurText";
import { SpringTabs } from "@/components/motion/SpringTabs";
import { AnimatedCopyButton } from "@/components/motion/AnimatedCopyButton";

const ADMIN_TABS = [
  { key: "models" as const, label: "AI 模型库" },
  { key: "science" as const, label: "科学影像库" },
  { key: "chronicle" as const, label: "编年史节点" },
  { key: "comments" as const, label: "评论审核" },
];

export function AdminClient() {
  const { showToast } = useApp();
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<"models" | "science" | "chronicle" | "comments">("models");
  const [status, setStatus] = useState({ mode: "local", supabaseConfigured: false, aiProxyConfigured: false });
  const [models, setModels] = useState<AIModel[]>([]);
  const [science, setScience] = useState<ScienceItem[]>([]);
  const [chronicle, setChronicle] = useState<ChronicleEvent[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [schemaSql, setSchemaSql] = useState("");

  // 快速新增表单状态
  const [newEvYear, setNewEvYear] = useState("2027");
  const [newEvTrack, setNewEvTrack] = useState<"space" | "ai">("space");
  const [newEvTitle, setNewEvTitle] = useState("");
  const [newEvDesc, setNewEvDesc] = useState("");

  const [newModelName, setNewModelName] = useState("");
  const [newModelVendor, setNewModelVendor] = useState("");
  const [newModelDesc, setNewModelDesc] = useState("");
  const [newModelUrl, setNewModelUrl] = useState("");

  const [newSciTitle, setNewSciTitle] = useState("");
  const [newSciTag, setNewSciTag] = useState("深空观测");
  const [newSciCat, setNewSciCat] = useState<"space" | "experiment" | "compute">("space");
  const [newSciSrc, setNewSciSrc] = useState("/assets/home/韦伯空间望远镜.jpg");
  const [newSciSummary, setNewSciSummary] = useState("");

  const loadAdminData = useCallback(async () => {
    const [dataRes, sqlRes] = await Promise.all([
      fetch("/api/admin/content", { cache: "no-store" }),
      fetch("/api/admin/content?sql=1", { cache: "no-store" }),
    ]);
    if (dataRes.ok) {
      const data = (await dataRes.json()) as {
        status: typeof status;
        models: AIModel[];
        science: ScienceItem[];
        chronicle: ChronicleEvent[];
        comments: CommentItem[];
      };
      setStatus(data.status);
      setModels(data.models);
      setScience(data.science);
      setChronicle(data.chronicle);
      setComments(data.comments);
    }
    if (sqlRes.ok) {
      const sq = (await sqlRes.json()) as { sql?: string };
      if (sq.sql) setSchemaSql(sq.sql);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ authenticated?: boolean }>)
      .then((d) => {
        if (d.authenticated) {
          setAuthed(true);
          void loadAdminData();
        }
      })
      .finally(() => setChecking(false));
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setLoginError(err.error || "口令错误");
      return;
    }
    setAuthed(true);
    setPassword("");
    await loadAdminData();
    showToast("已解锁动态内容管理后台");
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthed(false);
    showToast("已退出管理后台");
  };

  const addChronicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvYear.trim() || !newEvTitle.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "chronicle",
        data: {
          year: newEvYear.trim(),
          track: newEvTrack,
          title: newEvTitle.trim(),
          description: newEvDesc.trim() || "通过管理后台新增的深空探索里程碑。",
          sortOrder: chronicle.length + 1,
        },
      }),
    });
    if (res.ok) {
      setNewEvTitle("");
      setNewEvDesc("");
      await loadAdminData();
      showToast("已新增编年史节点并同步前台");
    }
  };

  const addModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModelName.trim() || !newModelVendor.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "models",
        data: {
          name: newModelName.trim(),
          vendor: newModelVendor.trim(),
          url: newModelUrl.trim() || "https://www.deepseek.com",
          description: newModelDesc.trim() || "通过管理后台新增的 AI 模型条目。",
          strength: "综合推理与多模态协作",
          flagshipSeries: "—",
          contextWindow: "以官方为准",
          modalities: "文本",
          capabilities: [],
          tags: ["后台新增"],
          category: "general",
          themeKey: "deepseek",
          icon: "/assets/home/DeepSeek图标.svg",
          sortOrder: models.length + 1,
        },
      }),
    });
    if (res.ok) {
      setNewModelName("");
      setNewModelVendor("");
      setNewModelDesc("");
      setNewModelUrl("");
      await loadAdminData();
      showToast("已新增 AI 模型并同步前台");
    }
  };

  const addScience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSciTitle.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity: "science",
        data: {
          title: newSciTitle.trim(),
          tag: newSciTag.trim() || "科普影像",
          category: newSciCat,
          src: newSciSrc.trim() || "/assets/home/韦伯空间望远镜.jpg",
          summary: newSciSummary.trim() || "通过管理后台新增的科学影像条目。",
          sortOrder: science.length + 1,
        },
      }),
    });
    if (res.ok) {
      setNewSciTitle("");
      setNewSciSummary("");
      await loadAdminData();
      showToast("已新增科学影像并同步前台");
    }
  };

  const deleteEntity = async (entity: "models" | "science" | "chronicle", id: string) => {
    const res = await fetch(`/api/admin/content?entity=${entity}&id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      await loadAdminData();
      showToast("已删除并刷新前台数据");
    }
  };

  const removeComment = async (id: string) => {
    const res = await fetch(`/api/community/comments?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== id));
      showToast("已删除该评论");
    }
  };

  if (checking) {
    return (
      <main className="mx-auto max-w-[1080px] px-5 py-16 text-center text-sm text-[#8696b0]">
        正在校验管理员会话…
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="mx-auto flex max-w-[460px] flex-col px-5 py-16">
        <div className="uq-panel p-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e8c589]/25 bg-[#e8c589]/10 text-[#e8c589]">
            <Lock className="h-5 w-5" />
          </div>
          <BlurText text="管理后台解锁" className="mb-2 text-2xl font-semibold text-[#f5f5f7]" />
          <p className="mb-5 text-[13.5px] leading-6 text-[#9a9aa3]">
            仅限站点管理员访问，请输入管理员口令以管理内容与审核留言。
          </p>
          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <input
              id="adminPasswordInput"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="输入管理员口令"
              className="rounded-xl border border-white/15 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none focus:border-[#e8c589]/50"
            />
            {loginError && <p className="text-xs text-rose-400">{loginError}</p>}
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#e8c589] px-5 py-2.5 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5]"
            >
              解锁进入后台
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1080px] px-5 py-7">
      <section className="uq-panel mb-6 px-7 py-7 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#e8c589]/25 bg-[#e8c589]/[0.08] px-3 py-1 font-mono text-xs text-[#e8c589]">
              <ShieldCheck className="h-3.5 w-3.5" />
              ADMIN CMS · DYNAMIC STORAGE
            </div>
            <BlurText text="动态内容管理后台" className="text-[28px] font-semibold text-[#f5f5f7]" />
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-medium text-[#d2d2d7] hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            退出管理
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.35fr_1.1fr]">
          <div className="rounded-xl border border-white/[0.08] bg-[#070709] p-3.5">
            <span className="flex items-center gap-1.5 text-xs text-[#787882]">
              <Database className="h-3.5 w-3.5 text-[#34d399]" />
              当前存储引擎
            </span>
            <strong className="mt-1 block font-mono text-sm text-[#34d399]">
              {status.mode === "supabase" ? "SUPABASE CLOUD" : "LOCAL SERVER DB"}
            </strong>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#070709] p-3.5">
            <span className="text-xs text-[#787882]">AI 托管代理</span>
            <strong className="mt-1 block font-mono text-sm text-[#f5f5f7]">
              {status.aiProxyConfigured ? "LIVE (已配环境变量)" : "用户自备 API Key（BYOK）"}
            </strong>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#070709] p-3.5">
            <span className="text-xs text-[#787882]">数据条目统计</span>
            <strong className="mt-1 block whitespace-nowrap font-mono text-[13px] text-[#e8c589]">
              {models.length} 模型 · {science.length} 影像 · {chronicle.length} 节点
            </strong>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#070709] p-3.5">
            <div>
              <span className="block text-xs text-[#787882]">云端建表 SQL</span>
              <strong className="block text-xs text-[#d2d2d7]">schema.sql</strong>
            </div>
            <AnimatedCopyButton text={schemaSql} label="复制 SQL" copiedLabel="已复制 SQL" />
          </div>
        </div>
      </section>

      <section className="uq-panel p-6 sm:p-8">
        <div className="mb-5">
          <SpringTabs layoutId="admin-tabs" options={ADMIN_TABS} value={tab} onChange={setTab} />
        </div>

        {tab === "models" && (
          <div>
            <form onSubmit={addModel} className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:grid-cols-2">
              <input value={newModelName} onChange={(e) => setNewModelName(e.target.value)} placeholder="模型名称（必填）" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <input value={newModelVendor} onChange={(e) => setNewModelVendor(e.target.value)} placeholder="研发厂商（必填）" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <input value={newModelUrl} onChange={(e) => setNewModelUrl(e.target.value)} placeholder="官网 URL（可选）" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <input value={newModelDesc} onChange={(e) => setNewModelDesc(e.target.value)} placeholder="简短介绍" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <button type="submit" className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full bg-[#e8c589] px-4 py-2 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5] sm:col-span-2">
                <Plus className="h-4 w-4" /> 新增 AI 模型
              </button>
            </form>
            <div className="flex flex-col gap-2">
              {models.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#121215] px-4 py-3">
                  <div className="min-w-0">
                    <strong className="text-sm text-[#f5f5f7]">{m.name}</strong>
                    <span className="ml-2 text-xs text-[#787882]">{m.vendor} · 赞 {m.likesCount}</span>
                  </div>
                  <button type="button" onClick={() => void deleteEntity("models", m.id)} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500/20">
                    <Trash2 className="h-3 w-3" /> 删除
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "science" && (
          <div>
            <form onSubmit={addScience} className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:grid-cols-2">
              <input value={newSciTitle} onChange={(e) => setNewSciTitle(e.target.value)} placeholder="影像标题（必填）" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <input value={newSciTag} onChange={(e) => setNewSciTag(e.target.value)} placeholder="标签" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <select value={newSciCat} onChange={(e) => setNewSciCat(e.target.value as "space" | "experiment" | "compute")} className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white">
                <option value="space">航天探索</option>
                <option value="experiment">空间实验</option>
                <option value="compute">前沿算力</option>
              </select>
              <input value={newSciSrc} onChange={(e) => setNewSciSrc(e.target.value)} placeholder="图片路径" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <input value={newSciSummary} onChange={(e) => setNewSciSummary(e.target.value)} placeholder="简介" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white sm:col-span-2" />
              <button type="submit" className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full bg-[#e8c589] px-4 py-2 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5] sm:col-span-2">
                <Plus className="h-4 w-4" /> 新增科学影像
              </button>
            </form>
            <div className="flex flex-col gap-2">
              {science.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#121215] px-4 py-3">
                  <div className="min-w-0">
                    <strong className="text-sm text-[#f5f5f7]">{s.title}</strong>
                    <span className="ml-2 text-xs text-[#787882]">{s.tag} · 赞 {s.likesCount}</span>
                  </div>
                  <button type="button" onClick={() => void deleteEntity("science", s.id)} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500/20">
                    <Trash2 className="h-3 w-3" /> 删除
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "chronicle" && (
          <div>
            <form onSubmit={addChronicle} className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:grid-cols-3">
              <input id="adminEvYear" value={newEvYear} onChange={(e) => setNewEvYear(e.target.value)} placeholder="年份（如 2027）" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <select value={newEvTrack} onChange={(e) => setNewEvTrack(e.target.value as "space" | "ai")} className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white">
                <option value="space">深空探索</option>
                <option value="ai">人工智能</option>
              </select>
              <input id="adminEvTitle" value={newEvTitle} onChange={(e) => setNewEvTitle(e.target.value)} placeholder="节点标题（必填）" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white" />
              <input id="adminEvDesc" value={newEvDesc} onChange={(e) => setNewEvDesc(e.target.value)} placeholder="节点简介" className="rounded-xl border border-white/14 bg-[#070709] px-3.5 py-2 text-sm text-white sm:col-span-3" />
              <button type="submit" id="adminEvSubmit" className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full bg-[#e8c589] px-4 py-2 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5] sm:col-span-3">
                <Plus className="h-4 w-4" /> 新增编年史节点
              </button>
            </form>
            <div className="flex flex-col gap-2">
              {chronicle.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#121215] px-4 py-3">
                  <div className="min-w-0">
                    <span className="mr-2 font-mono text-xs font-semibold text-[#e8c589]">{ev.year}</span>
                    <strong className="text-sm text-[#f5f5f7]">{ev.title}</strong>
                  </div>
                  <button type="button" onClick={() => void deleteEntity("chronicle", ev.id)} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500/20">
                    <Trash2 className="h-3 w-3" /> 删除
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "comments" && (
          <div className="flex flex-col gap-2.5">
            {comments.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#787882]">暂无留言。</p>
            ) : (
              comments.map((c) => (
                <div key={c.id} className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#121215] px-4 py-3">
                  <div className="min-w-0">
                    <strong className="text-sm text-[#f5f5f7]">{c.authorName}</strong>
                    <p className="mt-1 text-xs leading-5 text-[#b4b4bd]">{c.content}</p>
                  </div>
                  <button type="button" onClick={() => void removeComment(c.id)} className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500/20">
                    <Trash2 className="h-3 w-3" /> 删除
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </main>
  );
}
