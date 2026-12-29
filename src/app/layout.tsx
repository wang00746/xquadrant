import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";
import { StarfieldCanvas } from "@/components/motion/StarfieldCanvas";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { TopNav } from "@/components/layout/TopNav";
import { FavoritesDrawer } from "@/components/layout/FavoritesDrawer";
import { LightboxModal } from "@/components/layout/LightboxModal";
import { AboutModal } from "@/components/layout/AboutModal";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "未知象限 · 深空探索与前沿人工智能平台",
  description:
    "探索深空天文影像、国际空间站实时轨道、行星物理互动实验、前沿 AI 模型对比与观测交流社区。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="flex min-h-screen flex-col">
        <AppProvider>
          <StarfieldCanvas />
          <ScrollProgress />
          <TopNav />
          <div className="flex-1">{children}</div>
          <SiteFooter />
          <FavoritesDrawer />
          <LightboxModal />
          <AboutModal />
        </AppProvider>
      </body>
    </html>
  );
}
