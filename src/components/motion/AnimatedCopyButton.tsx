"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";

interface AnimatedCopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

/**
 * Magic UI / Animate UI 描线打勾复制按钮
 */
export function AnimatedCopyButton({
  text,
  label = "复制",
  copiedLabel = "已复制",
  className = "",
}: AnimatedCopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async () => {
    const clean = text.trim();
    if (!clean) return;
    let ok = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(clean);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = clean;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
    }
    if (!ok) return;

    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={handleCopy}
      aria-label={copied ? "已复制到剪贴板" : label}
      className={`inline-flex min-h-[26px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
        copied
          ? "border-[#e8c589]/45 bg-[#e8c589]/14 text-[#e8c589]"
          : "border-white/12 bg-white/[0.04] text-[#9a9aa3] hover:border-[#e8c589]/35 hover:bg-[#e8c589]/10 hover:text-[#f5f5f7]"
      } ${className}`}
    >
      <span className="relative h-3.5 w-3.5">
        {!copied ? (
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="9" y="9" width="11" height="11" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 fill-none stroke-current"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <motion.path
              d="M20 6 9 17l-5-5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
        )}
      </span>
      <span>{copied ? copiedLabel : label}</span>
    </motion.button>
  );
}
