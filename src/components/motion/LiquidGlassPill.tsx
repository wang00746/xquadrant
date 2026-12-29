"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

interface LiquidGlassPillProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

/**
 * 暖月光镀金实心主行动胶囊按钮（取代原双层错位滤镜包装）
 */
export function LiquidGlassPill({ children, className = "", onClick }: LiquidGlassPillProps) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`inline-flex h-[42px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-[#e8c589] px-6 text-sm font-semibold text-[#09090b] transition-colors hover:bg-[#f3d7a5] ${className}`}
    >
      {children}
    </motion.button>
  );
}
