"use client";

import { motion } from "motion/react";

export interface TabOption<T extends string> {
  key: T;
  label: string;
}

interface SpringTabsProps<T extends string> {
  layoutId: string;
  options: TabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  className?: string;
}

/**
 * Animate UI 风格共享布局弹簧胶囊 Tabs（原装 motion/react layoutId）
 */
export function SpringTabs<T extends string>({
  layoutId,
  options,
  value,
  onChange,
  className = "",
}: SpringTabsProps<T>) {
  return (
    <div
      className={`relative inline-flex flex-wrap items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <button
            key={opt.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.key)}
            className={`relative z-10 cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors active:scale-95 ${
              active ? "text-[#09090b]" : "text-[#9a9aa3] hover:text-[#f5f5f7]"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full bg-[#f5f5f7]"
              />
            )}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
