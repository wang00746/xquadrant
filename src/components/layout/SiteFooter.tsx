"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";

export function SiteFooter() {
  const pathname = usePathname();
  const { setAboutOpen } = useApp();
  if (pathname === "/login") return null;

  return (
    <footer
      id="site-footer"
      className="mt-12 border-t border-white/[0.09] bg-black px-5 pt-12 pb-8 text-[13px] text-[#d2d2d7]"
    >
      <div className="mx-auto max-w-[1120px]">
        <div className="grid gap-10 border-b border-white/[0.08] pb-8 lg:grid-cols-[1.2fr_2.8fr]">
          <div>
            <div className="mb-3.5 flex items-center gap-3">
              <img src="/assets/2.webp" alt="未知象限 Logo" width={36} height={36} className="h-9 w-9 object-contain" />
              <strong className="text-[17px] font-semibold tracking-wider text-[#f5f5f7]">未知象限</strong>
            </div>
            <p className="mb-4 max-w-[320px] leading-7 text-[#9a9aa3]">
              把深空探索与前沿 AI 放进同一扇窗口，记录那些让人忍不住多看一眼的未知与突破。
            </p>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="cursor-pointer rounded-full border border-[#e8c589]/30 bg-[#e8c589]/[0.08] px-4 py-1.5 text-xs font-medium text-[#e8c589] transition-colors hover:bg-[#e8c589]/16"
            >
              关于本站与命名由来 →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-7 sm:grid-cols-3">
            <div>
              <h4 className="mb-3 text-xs font-semibold tracking-wider text-[#787882]">站点频道</h4>
              <ul className="flex flex-col gap-2.5">
                <li><Link href="/" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">探索大厅</Link></li>
                <li><Link href="/lab" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">科学展厅</Link></li>
                <li><Link href="/chronicle" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">深空编年史</Link></li>
                <li><Link href="/models" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">AI 选型台</Link></li>
                <li><Link href="/community" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">观测社区</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-semibold tracking-wider text-[#787882]">天文与航天资料</h4>
              <ul className="flex flex-col gap-2.5">
                <li><a href="https://www.nasa.gov/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">美国宇航局（NASA）</a></li>
                <li><a href="https://webbtelescope.org/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">韦伯望远镜（JWST）</a></li>
                <li><a href="https://www.cmse.gov.cn/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">中国载人航天工程网</a></li>
                <li><a href="https://www.esa.int/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">欧空局（ESA）</a></li>
                <li><a href="https://www.stsci.edu/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">太空望远镜研究所</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-semibold tracking-wider text-[#787882]">AI 官方入口</h4>
              <ul className="flex flex-col gap-2.5">
                <li><a href="https://deepmind.google/models/gemini/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">Gemini · Google DeepMind</a></li>
                <li><a href="https://openai.com/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">ChatGPT · OpenAI</a></li>
                <li><a href="https://www.anthropic.com/" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">Claude · Anthropic</a></li>
                <li><a href="https://www.deepseek.com" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">DeepSeek · 深度求索</a></li>
                <li><a href="https://xinghuo.xfyun.cn" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">讯飞星火 · 科大讯飞</a></li>
                <li><a href="https://www.doubao.com/about" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">豆包 · 字节跳动</a></li>
                <li><a href="https://www.aliyun.com/product/qwen" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">通义千问 · 阿里云</a></li>
                <li><a href="https://open.bigmodel.cn" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">GLM · 智谱</a></li>
                <li><a href="https://www.moonshot.cn" target="_blank" rel="noopener noreferrer" className="text-[#d2d2d7]/85 no-underline hover:text-[#e8c589]">Kimi · 月之暗面</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-xs text-[#787882]">
          <span>© 2026 未知象限 · xquadrant</span>
          <a href="#" className="font-medium text-[#d2d2d7] no-underline hover:text-[#e8c589]">
            返回顶部 ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
