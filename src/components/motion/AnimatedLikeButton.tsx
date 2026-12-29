"use client";

import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { MotionNumber } from "./MotionNumber";

interface AnimatedLikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: (e: React.MouseEvent) => void;
  className?: string;
}

/**
 * Animate UI 风格点赞按钮（弹簧微回弹 + 原装 NumberFlow 实时数字滚筒）
 */
export function AnimatedLikeButton({ liked, count, onToggle, className = "" }: AnimatedLikeButtonProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={onToggle}
      aria-pressed={liked}
      className={`inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors ${
        liked
          ? "border-rose-400/45 bg-rose-500/15 text-rose-300"
          : "border-white/12 bg-white/[0.04] text-[#9a9aa3] hover:border-rose-400/35 hover:bg-rose-500/10 hover:text-rose-200"
      } ${className}`}
    >
      <motion.span
        key={liked ? "on" : "off"}
        initial={{ scale: 0.7 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        className="inline-flex"
      >
        <Heart className={`h-3.5 w-3.5 ${liked ? "fill-rose-400 text-rose-400" : ""}`} />
      </motion.span>
      <MotionNumber value={count} />
    </motion.button>
  );
}
