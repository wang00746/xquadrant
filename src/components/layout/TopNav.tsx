"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { MotionNumber } from "@/components/motion/MotionNumber";

const NAV_ITEMS = [
  { href: "/", label: "探索大厅" },
  { href: "/lab", label: "科学展厅" },
  { href: "/chronicle", label: "深空编年史" },
  { href: "/models", label: "AI 选型台" },
  { href: "/community", label: "观测社区" },
  { href: "/admin", label: "管理后台" },
];

export function TopNav() {
  const pathname = usePathname();
  const { favorites, setDrawerOpen, user, signOut } = useApp();

  if (pathname === "/login") return null;

  return (
    <header className="uq-top-nav sticky top-0 z-[100] w-full px-5 py-3">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[18px] font-bold tracking-wider text-[#f5f7fb] no-underline"
        >
          <img src="/assets/2.webp" alt="未知象限 Logo" width={34} height={34} className="h-[34px] w-[34px] object-contain" />
          <span>未知象限</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-bold no-underline transition-colors ${
                  active ? "text-[#070a0f]" : "text-[#98a6be] hover:bg-[#8ab4ff]/10 hover:text-[#f5f7fb]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="top-nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#f5f7fb] shadow-[0_2px_10px_rgba(88,166,255,0.22)]"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="favDrawerBtn"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.06] px-3.5 py-1.5 text-[13px] font-bold text-[#d8e0ee] transition-colors hover:border-[#8ab4ff]/45 hover:bg-[#8ab4ff]/15 hover:text-[#f5f7fb] active:scale-95"
          >
            <Star className="h-3.5 w-3.5 text-[#f6c453]" />
            <span>收藏</span>
            <MotionNumber value={favorites.length} className="font-mono text-[#2dd4bf]" />
          </button>

          {user ? (
            <button
              type="button"
              onClick={signOut}
              title={`当前账号：${user.email}`}
              className="inline-flex cursor-pointer items-center rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.06] px-3.5 py-1.5 text-[13px] font-bold text-[#d8e0ee] transition-colors hover:border-[#8ab4ff]/45 hover:bg-[#8ab4ff]/15 hover:text-[#f5f7fb]"
            >
              退出登录
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center rounded-full border border-[#8ab4ff]/25 bg-[#8ab4ff]/[0.06] px-3.5 py-1.5 text-[13px] font-bold text-[#d8e0ee] no-underline transition-colors hover:border-[#8ab4ff]/45 hover:bg-[#8ab4ff]/15 hover:text-[#f5f7fb]"
            >
              登录 / 注册
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
