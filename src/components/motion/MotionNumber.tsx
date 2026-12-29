"use client";

import NumberFlow, { type Format } from "@number-flow/react";

interface MotionNumberProps {
  value: number;
  format?: Format;
  prefix?: string;
  suffix?: string;
  className?: string;
}

/**
 * 原装 @number-flow/react 统一封装（等宽防抖动 + 顺滑滚筒）
 */
export function MotionNumber({ value, format, prefix, suffix, className = "" }: MotionNumberProps) {
  return (
    <span className={`inline-flex items-baseline overflow-hidden leading-none tabular-nums ${className}`}>
      <NumberFlow
        value={value}
        format={format}
        prefix={prefix}
        suffix={suffix}
        transformTiming={{ duration: 460, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" }}
        spinTiming={{ duration: 460, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" }}
      />
    </span>
  );
}
