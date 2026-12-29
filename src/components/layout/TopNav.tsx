"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Star, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { MotionNumber } from "@/components/motion/MotionNumber";

const NAV_ITEMS = [
  { href: "/", label: "探索大厅" },
  { href: "/lab", label: "科学展厅" },
  { href: "/chronicle", label: "深空编年史" },
  { href: "/models", label: "AI 选型台" },
  { href: "/community", label: "观测社区" },
];

export function TopNav() {
  const pathname = usePathname();
  const { favorites, setDrawerOpen, setAboutOpen, user, signOut } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/login") return null;

  return (
    <header className="uq-top-nav sticky top-0 z-[100] w-full">
      <div className="mx-auto flex h-[56px] max-w-[1160px] items-center justify-between gap-3 px-4 sm:h-[62px] sm:px-5">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex shrink-0 items-center gap-2.5 text-[17px] font-semibold tracking-wider text-[#f5f5f7] no-underline"
        >
          <img
            src="/assets/2.webp"
            alt="未知象限 Logo"
            width={30}
            height={30}
            className="h-[30px] w-[30px] object-contain"
          />
          <span>未知象限</span>
        </Link>

        {/* 桌面端主导航 */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-3.5 py-1.5 text-[13.5px] font-medium no-underline transition-colors ${
                  active ? "text-[#09090b]" : "text-[#9a9aa3] hover:text-[#f5f5f7]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="top-nav-active-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#f5f5f7]"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 右侧操作 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            className="hidden cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium text-[#9a9aa3] transition-colors hover:text-[#e8c589] lg:inline-flex"
          >
            关于
          </button>

          <button
            type="button"
            id="favDrawerBtn"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 text-[12.5px] font-medium text-[#d2d2d7] transition-colors hover:border-[#e8c589]/35 hover:text-[#f5f5f7] active:scale-95"
          >
            <Star className="h-3.5 w-3.5 text-[#e8c589]" />
            <span className="hidden sm:inline">收藏</span>
            <MotionNumber value={favorites.length} className="font-mono text-[#e8c589]" />
          </button>

          {user ? (
            <button
              type="button"
              onClick={signOut}
              title={`当前账号：${user.email}`}
              className="hidden h-[34px] cursor-pointer items-center rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-[12.5px] font-medium text-[#d2d2d7] transition-colors hover:border-white/25 hover:text-white md:inline-flex"
            >
              退出登录
            </button>
          ) : (
            <Link
              href="/login"
              className="hidden h-[34px] items-center rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-[12.5px] font-medium text-[#d2d2d7] no-underline transition-colors hover:border-[#e8c589]/35 hover:text-white md:inline-flex"
            >
              登录
            </Link>
          )}

          {/* 移动端汉堡按钮 */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "收起菜单" : "展开菜单"}
            aria-expanded={mobileOpen}
            className="inline-flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-[#f5f5f7] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* 移动端下拉菜单 */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#070709] md:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-3" aria-label="移动端导航">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-[14px] font-medium no-underline transition-colors ${
                      active
                        ? "bg-[#e8c589]/15 text-[#e8c589]"
                        : "text-[#d2d2d7] hover:bg-white/[0.05]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="my-1.5 border-t border-white/[0.08]" />
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setAboutOpen(true);
                }}
                className="cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-[14px] font-medium text-[#9a9aa3] hover:bg-white/[0.05] hover:text-[#e8c589]"
              >
                关于未知象限
              </button>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void signOut();
                  }}
                  className="cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-[14px] font-medium text-[#9a9aa3] hover:bg-white/[0.05] hover:text-white"
                >
                  退出登录
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-[14px] font-medium text-[#e8c589] no-underline hover:bg-white/[0.05]"
                >
                  登录 / 注册 →
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
