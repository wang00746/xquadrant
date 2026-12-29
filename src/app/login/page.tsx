"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [view, setView] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const mail = email.trim();
    if (!mail || !mail.includes("@")) {
      setError("请输入有效的电子邮件地址");
      return;
    }
    if (!password) {
      setError("请输入密码");
      return;
    }

    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError("登录服务暂不可用，请稍后重试");
      return;
    }
    setBusy(true);
    const { error: authErr } = await sb.auth.signInWithPassword({ email: mail, password });
    setBusy(false);
    if (authErr) {
      setError(`登录失败：${authErr.message}`);
    } else {
      setSuccess("✓ 登录成功，正在进入探索大厅…");
      router.push("/");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!email.trim() || password.length < 6 || password !== confirmPwd) {
      setError("请填写有效邮箱，密码至少 6 位且两次一致");
      return;
    }
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError("登录服务暂不可用，请稍后重试");
      return;
    }
    setBusy(true);
    const { data, error: authErr } = await sb.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    setBusy(false);
    if (authErr) setError(`注册失败：${authErr.message}`);
    else if (data.session) router.push("/");
    else setSuccess(`✓ 验证邮件已发送至 ${email.trim()}，确认后即可登录！`);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const sb = getSupabaseBrowserClient();
    if (!sb) {
      setError("登录服务暂不可用，请稍后重试");
      return;
    }
    setBusy(true);
    const { error: authErr } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    setBusy(false);
    if (authErr) setError(`发送失败：${authErr.message}`);
    else setSuccess(`✓ 重置链接已发送至 ${email.trim()}`);
  };

  const handleOAuth = async (provider: "google" | "github") => {
    const sb = getSupabaseBrowserClient();
    if (!sb) return;
    const { error: authErr } = await sb.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (authErr) setError(`${provider} 登录失败：${authErr.message}`);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-8">
      {/* 与全站一致的纯黑深空微晕背景（StarfieldCanvas 已由 RootLayout 挂载） */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 bg-[radial-gradient(60%_50%_at_50%_40%,rgba(232,197,137,0.08)_0%,rgba(0,0,0,0)_72%)]"
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[400px] rounded-[24px] border border-white/12 bg-[#0d0d10]/92 px-8 py-9 backdrop-blur-md"
      >
        <div className="mb-3.5 flex justify-center">
          <img src="/assets/2.webp" alt="未知象限" width={50} height={50} className="h-[50px] w-[50px] object-contain" />
        </div>
        <h1 className="mb-1 text-center text-2xl font-semibold text-[#f5f5f7]">
          {view === "login" ? "未知象限" : view === "register" ? "注册账号" : "重置密码"}
        </h1>
        <p className="mb-6 text-center text-xs text-[#9a9aa3]">仰望深空，对话智能 · 登录同步收藏与互动</p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-400/35 bg-rose-500/12 px-3 py-2 text-center text-xs text-rose-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-xl border border-[#34d399]/35 bg-[#34d399]/12 px-3 py-2 text-center text-xs text-[#34d399]">
            {success}
          </div>
        )}

        {view === "login" && (
          <form onSubmit={handleLogin} className="flex flex-col gap-3.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="电子邮件地址"
              className="rounded-xl border border-white/14 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/50"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              className="rounded-xl border border-white/14 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/50"
            />
            <button
              type="submit"
              disabled={busy}
              className="cursor-pointer rounded-full bg-[#e8c589] py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-[#f3d7a5] disabled:opacity-60"
            >
              {busy ? "登录中…" : "登录"}
            </button>

            <div className="my-1 text-center text-xs text-[#787882]">其他登录方式</div>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => void handleOAuth("google")}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/[0.04] hover:border-[#e8c589]/35 hover:bg-white/10"
                title="Google 登录"
              >
                <img src="/assets/google.png" alt="Google" className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => void handleOAuth("github")}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/[0.04] hover:border-[#e8c589]/35 hover:bg-white/10"
                title="GitHub 登录"
              >
                <img src="/assets/github.png" alt="GitHub" className="h-5 w-5 brightness-125 invert" />
              </button>
            </div>

            <div className="mt-2 flex flex-col items-center gap-2 text-xs text-[#9a9aa3]">
              <div className="flex gap-4">
                <button type="button" onClick={() => setView("register")} className="cursor-pointer text-[#e8c589] hover:underline">
                  注册新账号
                </button>
                <button type="button" onClick={() => setView("forgot")} className="cursor-pointer text-[#e8c589] hover:underline">
                  忘记密码？
                </button>
              </div>
              <Link href="/" className="mt-1 text-[13px] text-[#d2d2d7] no-underline hover:text-[#e8c589]">
                暂不登录，直接浏览展厅 →
              </Link>
            </div>
          </form>
        )}

        {view === "register" && (
          <form onSubmit={handleRegister} className="flex flex-col gap-3.5">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="注册邮箱" className="rounded-xl border border-white/14 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/50" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="设置密码（至少 6 位）" className="rounded-xl border border-white/14 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/50" />
            <input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} placeholder="确认密码" className="rounded-xl border border-white/14 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/50" />
            <button type="submit" disabled={busy} className="cursor-pointer rounded-full bg-[#e8c589] py-2.5 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5]">
              {busy ? "注册中…" : "立即注册"}
            </button>
            <button type="button" onClick={() => setView("login")} className="cursor-pointer text-xs text-[#e8c589] hover:underline">
              返回登录
            </button>
          </form>
        )}

        {view === "forgot" && (
          <form onSubmit={handleForgot} className="flex flex-col gap-3.5">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="请输入注册邮箱" className="rounded-xl border border-white/14 bg-[#070709] px-4 py-2.5 text-sm text-[#f5f5f7] outline-none placeholder:text-[#787882] focus:border-[#e8c589]/50" />
            <button type="submit" disabled={busy} className="cursor-pointer rounded-full bg-[#e8c589] py-2.5 text-sm font-semibold text-[#09090b] hover:bg-[#f3d7a5]">
              发送重置邮件
            </button>
            <button type="button" onClick={() => setView("login")} className="cursor-pointer text-xs text-[#e8c589] hover:underline">
              返回登录
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
