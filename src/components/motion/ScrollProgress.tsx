"use client";

import { motion, useScroll, useSpring } from "motion/react";

/**
 * Magic UI ScrollProgress（基于原装 motion/react useScroll + useSpring）
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[120] h-[2px] origin-left pointer-events-none bg-gradient-to-r from-[#e8c589] to-[#f3d7a5]"
      style={{ scaleX }}
    />
  );
}
