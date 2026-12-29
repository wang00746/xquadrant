import { NextResponse } from "next/server";
import type { IssState } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

let issCache: { data: IssState; cachedAt: number; source: "live" | "sim" } | null = null;
const CACHE_TTL_MS = 4000;

function simulateIss(): IssState {
  const t = Date.now() / 1000;
  const period = 92.68 * 60;
  const phase = ((t % period) / period) * Math.PI * 2;
  const latitude = 51.6 * Math.sin(phase);
  const rawLon = (((t / 60) * 3.88) % 360) - 180;
  const longitude = ((rawLon + 540) % 360) - 180;
  return {
    latitude,
    longitude,
    altitude: 418.4 + Math.sin(phase * 2) * 3.2,
    velocity: 27580,
    visibility: Math.cos(phase) > 0 ? "daylight" : "eclipsed",
    timestamp: Math.floor(t),
  };
}

export async function GET() {
  if (issCache && Date.now() - issCache.cachedAt < CACHE_TTL_MS) {
    return NextResponse.json({
      data: issCache.data,
      source: issCache.source === "live" ? "cache" : "sim",
      updatedAt: new Date(issCache.cachedAt).toISOString(),
    });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch("https://api.wheretheiss.at/v1/satellites/25544", {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as IssState;
    issCache = { data, cachedAt: Date.now(), source: "live" };

    return NextResponse.json({
      data,
      source: "live",
      updatedAt: new Date().toISOString(),
    });
  } catch {
    clearTimeout(timeoutId);
    const sim = simulateIss();
    issCache = { data: sim, cachedAt: Date.now(), source: "sim" };
    return NextResponse.json({
      data: sim,
      source: "sim",
      updatedAt: new Date().toISOString(),
    });
  }
}
