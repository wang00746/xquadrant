"use client";

import { useEffect, useRef, useState } from "react";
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
 * 全站单右侧悬浮快捷书签栏（暗房镀金黑，按所在页显示对应名称；窄屏折叠至右下角）
 */
export function BookmarkNav({ title, items, extraLinks }: BookmarkNavProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  return (
    <aside
      ref={rootRef}
      aria-label={`${title}快捷书签`}
      className="fixed right-4 bottom-4 z-[90] flex flex-col items-end gap-2 min-[1421px]:top-1/2 min-[1421px]:bottom-auto min-[1421px]:w-[132px] min-[1421px]:-translate-y-1/2 min-[1421px]:items-stretch"
    >
      <div
        className={`uq-bookmark-glass w-[160px] rounded-2xl p-2.5 min-[1421px]:block min-[1421px]:w-full ${
          open ? "block" : "hidden"
        }`}
      >
        <div className="mb-2 border-b border-white/[0.08] px-2 pb-2 text-[11.5px] font-semibold tracking-wider text-[#e8c589]">
          {title}
        </div>
        <nav className="flex flex-col gap-0.5" aria-label="本页模块">
          {items.map((it) => (
            <a
              key={it.href}
              href={it.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2.5 py-1.5 text-[12.5px] text-[#9a9aa3] no-underline transition-colors hover:bg-white/[0.06] hover:text-[#f5f5f7]"
            >
              {it.label}
            </a>
          ))}
        </nav>
        <div className="mt-2 flex flex-col gap-0.5 border-t border-white/[0.08] pt-2">
          {extraLinks.map((it) =>
            it.href.startsWith("#") ? (
              <a
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2.5 py-1 text-xs text-[#787882] no-underline transition-colors hover:bg-white/[0.06] hover:text-[#e8c589]"
              >
                {it.label}
              </a>
            ) : (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2.5 py-1 text-xs text-[#787882] no-underline transition-colors hover:bg-white/[0.06] hover:text-[#e8c589]"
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
        className="uq-bookmark-glass inline-flex cursor-pointer items-center rounded-full px-3.5 py-2 text-[12.5px] font-medium text-[#f5f5f7] min-[1421px]:hidden"
      >
        {title}
      </button>
    </aside>
  );
}
