"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  layout?: boolean;
  onClick?: () => void;
  role?: string;
  tabIndex?: number;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
}

/**
 * 鼠标追踪聚光灯 + motion/react layout 弹簧平滑让位卡片
 */
export function SpotlightCard({
  children,
  className = "",
  layout = false,
  onClick,
  role,
  tabIndex,
  onKeyDown,
}: SpotlightCardProps) {
  const handlePointerMove: React.PointerEventHandler<HTMLDivElement> = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    e.currentTarget.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  return (
    <motion.div
      layout={layout}
      transition={{ layout: { type: "spring", stiffness: 320, damping: 30 } }}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      onKeyDown={onKeyDown}
      role={role}
      tabIndex={tabIndex}
      className={`spotlight-card ${className}`}
    >
      {children}
    </motion.div>
  );
}
