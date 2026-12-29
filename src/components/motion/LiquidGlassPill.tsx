"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

const RawLiquidGlass = dynamic(
  () => import("liquid-glass-react").then((mod) => mod.default),
  { ssr: false }
);

interface LiquidGlassPillProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

/**
 * 原装 liquid-glass-react 安全包装（仅用于首屏主行动浮层点缀，绝不包裹内容卡片）
 * SSR 阶段与不支持位移滤镜的浏览器下自动优雅呈现高质感半透明镜面胶囊。
 */
export function LiquidGlassPill({ children, className = "", onClick }: LiquidGlassPillProps) {
  return (
    <div
      className={`relative inline-flex h-[44px] w-[166px] shrink-0 items-center justify-center align-middle ${className}`}
    >
      <RawLiquidGlass
        displacementScale={28}
        blurAmount={0.08}
        saturation={145}
        aberrationIntensity={1.4}
        elasticity={0.18}
        cornerRadius={999}
        padding="10px 22px"
        onClick={onClick}
        style={{ position: "absolute", top: "50%", left: "50%", whiteSpace: "nowrap" }}
        className="cursor-pointer whitespace-nowrap border border-white/25 bg-white/[0.08] text-[#f5f7fb] shadow-[0_6px_22px_rgba(0,0,0,0.35)]"
      >
        {children}
      </RawLiquidGlass>
    </div>
  );
}
