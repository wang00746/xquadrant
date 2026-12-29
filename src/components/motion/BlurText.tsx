"use client";

import { motion } from "motion/react";

interface BlurTextProps {
  text: string;
  className?: string;
}

/**
 * React Bits BlurText 风格（基于原装 motion/react 实现）
 * 仅用于各页首屏唯一 <h1> 主标题，完成后释放 filter。
 */
export function BlurText({ text, className = "" }: BlurTextProps) {
  const segments = text.match(/[A-Za-z0-9]+|[\s]+|./gu) || [text];
  let idx = 0;

  return (
    <h1 className={className} aria-label={text}>
      {segments.map((seg, i) => {
        if (/^\s+$/.test(seg)) {
          return <span key={i}>{seg}</span>;
        }
        const delay = Math.min(idx * 0.014, 0.14);
        idx++;
        return (
          <motion.span
            key={i}
            aria-hidden="true"
            className="inline-block whitespace-pre"
            initial={{ opacity: 0.25, filter: "blur(3px)", y: 6 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
            transition={{
              duration: 0.3,
              delay,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {seg}
          </motion.span>
        );
      })}
    </h1>
  );
}
