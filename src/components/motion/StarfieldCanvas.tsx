"use client";

import { useEffect, useRef } from "react";

/**
 * React Bits 风格深空多层视差星场 Canvas（含偶发流星，切后台暂停与减动效静帧）
 */
export function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = () =>
      Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    interface Star {
      x: number;
      y: number;
      r: number;
      depth: number;
      alpha: number;
      speed: number;
      phase: number;
      tint: string;
    }
    interface Meteor {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      len: number;
    }

    let stars: Star[] = [];
    const meteors: Meteor[] = [];

    const buildStars = () => {
      const count = Math.min(Math.max(Math.floor((width * height) / 14500), 65), 160);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.35 + 0.35,
        depth: Math.random() * 0.75 + 0.25,
        alpha: Math.random() * 0.55 + 0.2,
        speed: Math.random() * 0.012 + 0.004,
        phase: Math.random() * Math.PI * 2,
        tint:
          Math.random() > 0.92
            ? "170, 205, 255"
            : Math.random() > 0.78
              ? "232, 197, 137"
              : "240, 240, 245",
      }));
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const px = (s.x + mouseX * s.depth * 18 + width) % width;
        const py = (s.y + mouseY * s.depth * 12 + height) % height;
        const a = reduced() ? s.alpha : s.alpha * (0.68 + 0.32 * Math.sin(time * s.speed * 0.08 + s.phase));
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint}, ${a.toFixed(3)})`;
        ctx.fill();
      }

      if (!reduced()) {
        if (meteors.length === 0 && Math.random() < 0.004) {
          meteors.push({
            x: Math.random() * width * 0.85,
            y: Math.random() * height * 0.35,
            vx: 7.5 + Math.random() * 4.5,
            vy: 3.4 + Math.random() * 2.2,
            life: 1,
            len: 75 + Math.random() * 65,
          });
        }
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.len, m.y - m.len * (m.vy / m.vx));
          grad.addColorStop(0, `rgba(245, 232, 205, ${(m.life * 0.72).toFixed(3)})`);
          grad.addColorStop(1, "rgba(245, 232, 205, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.len, m.y - m.len * (m.vy / m.vx));
          ctx.stroke();

          m.x += m.vx;
          m.y += m.vy;
          m.life -= 0.022;
          if (m.life <= 0 || m.x > width + 140 || m.y > height + 140) meteors.splice(i, 1);
        }
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      if (reduced()) draw(0);
    };

    const loop = (now: number) => {
      if (document.hidden || reduced()) {
        rafId = null;
        return;
      }
      draw(now);
      rafId = requestAnimationFrame(loop);
    };

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      targetY = (e.clientY / Math.max(height, 1) - 0.5) * 2;
    };

    const onVisibility = () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && rafId === null && !reduced()) {
        rafId = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduced()) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 block h-full w-full pointer-events-none"
    />
  );
}
