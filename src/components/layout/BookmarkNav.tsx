"use client";

import { useState } from "react";
import Link from "next/link";

export interface BookmarkItem {
  href: string;
  label: string;
}

interface BookmarkNavProps {
  title: string;
  items: BookmarkItem[];
  extraLinks: BookmarkItem[];
}

/**
 * 全站单右侧悬浮快捷书签栏（按所在页面显示各自名称，窄屏折叠至右下角）
 */
export function BookmarkNav({ title, items, extraLinks }: BookmarkNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <aside
      aria-label={`${title}快捷书签`}
      className="fixed right-4 bottom-5 z-[90] flex flex-col items-end gap-2 min-[1381px]:top-1/2 min-[1381px]:bottom-auto min-[1381px]:w-[134px] min-[1381px]:-translate-y-1/2 min-[1381px]:items-stretch"
    >
      <div
        className={`uq-bookmark-glass w-[160px] rounded-2xl p-2.5 min-[1381px]:block min-[1381px]:w-full ${
          open ? "block" : "hidden"
        }`}
      >
        <div className="mb-2 border-b border-white/[0.08] px-2 pb-2 text-xs font-bold tracking-wider text-[#8696b0]">
          {title}
        </div>
        <nav className="flex flex-col gap-1" aria-label="本页模块">
          {items.map((it) => (
            <a
              key={it.href}
              href={it.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg border-l-2 border-transparent px-2.5 py-1.5 text-[12.5px] text-[#98a6be] no-underline transition-colors hover:bg-[#8ab4ff]/10 hover:text-[#f5f7fb]"
            >
              {it.label}
            </a>
          ))}
        </nav>
        <div className="mt-2 flex flex-col gap-1 border-t border-white/[0.08] pt-2">
          {extraLinks.map((it) =>
            it.href.startsWith("#") ? (
              <a
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2.5 py-1 text-xs text-[#8696b0] no-underline transition-colors hover:bg-[#8ab4ff]/10 hover:text-[#f5f7fb]"
              >
                {it.label}
              </a>
            ) : (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2.5 py-1 text-xs text-[#8696b0] no-underline transition-colors hover:bg-[#8ab4ff]/10 hover:text-[#f5f7fb]"
              >
                {it.label}
              </Link>
            )
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="uq-bookmark-glass inline-flex cursor-pointer items-center rounded-full px-4 py-2 text-[13px] font-bold text-[#f5f7fb] min-[1381px]:hidden"
      >
        {title}
      </button>
    </aside>
  );
}
