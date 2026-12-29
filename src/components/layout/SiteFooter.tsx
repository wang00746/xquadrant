"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <footer id="site-footer" className="mt-10 border-t border-[#8ab4ff]/15 bg-[#06090e] px-5 pt-12 pb-7 text-[13px] text-[#d8e0ee]">
      <div className="mx-auto max-w-[1080px]">
        <div className="grid gap-10 border-b border-white/10 pb-8 lg:grid-cols-[1.15fr_2.85fr]">
          <div>
            <div className="mb-3.5 flex items-center gap-3">
              <img src="/assets/2.webp" alt="未知象限 Logo" width={40} height={40} className="h-10 w-10 object-contain" />
              <strong className="text-lg tracking-wider text-[#f5f7fb]">未知象限</strong>
            </div>
            <p className="max-w-[340px] leading-7 text-[#98a6be]">
              从深空红外观测到前沿通用人工智能，以全栈动态平台记录人类以科学与理性拓展未知边界的每一次探索。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-7 sm:grid-cols-3">
            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-[#8696b0]">站点探索</h4>
              <ul className="flex flex-col gap-2.5">
                <li><Link href="/" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">探索大厅</Link></li>
                <li><Link href="/lab" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">科学展厅</Link></li>
                <li><Link href="/chronicle" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">深空编年史</Link></li>
                <li><Link href="/models" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">AI 选型台</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-[#8696b0]">动态能力</h4>
              <ul className="flex flex-col gap-2.5">
                <li><Link href="/community" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">观测社区与热度榜</Link></li>
                <li><Link href="/admin" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">动态内容管理后台</Link></li>
                <li><Link href="/chronicle#radar-section" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">ISS 实时轨道雷达</Link></li>
                <li><Link href="/models#chat-section" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">AI 后端流式对话舱</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-[#8696b0]">信息来源</h4>
              <ul className="flex flex-col gap-2.5">
                <li><a href="https://www.nasa.gov/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">美国宇航局（NASA）</a></li>
                <li><a href="https://webbtelescope.org/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">韦伯望远镜影像库（JWST）</a></li>
                <li><a href="https://www.cmse.gov.cn/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">中国载人航天工程网（CMSE）</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-[#8696b0]">信息来源（附）</h4>
              <ul className="flex flex-col gap-2.5">
                <li><a href="https://www.esa.int/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">欧空局（ESA）</a></li>
                <li><a href="https://www.asc-csa.gc.ca/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">加空局（CSA）</a></li>
                <li><a href="https://www.stsci.edu/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">太空望远镜研究所（STScI）</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-[#8696b0]">AI（国际）</h4>
              <ul className="flex flex-col gap-2.5">
                <li><a href="https://www.deepmind.com/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">Google DeepMind · Gemini</a></li>
                <li><a href="https://openai.com/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">OpenAI · ChatGPT</a></li>
                <li><a href="https://www.anthropic.com/" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">Anthropic · Claude</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold tracking-wider text-[#8696b0]">AI（国内）</h4>
              <ul className="flex flex-col gap-2.5">
                <li><a href="https://www.deepseek.com" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">深度求索 · DeepSeek</a></li>
                <li><a href="https://xinghuo.xfyun.cn" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">科大讯飞 · 讯飞星火</a></li>
                <li><a href="https://www.doubao.com/about" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">字节跳动 · 豆包</a></li>
                <li><a href="https://www.aliyun.com/product/qwen" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">阿里云 · 通义千问</a></li>
                <li><a href="https://open.bigmodel.cn" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">智谱 · GLM</a></li>
                <li><a href="https://www.moonshot.cn" target="_blank" rel="noopener noreferrer" className="text-[#f5f7fb]/85 no-underline hover:text-white hover:underline">月之暗面 · Kimi</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-xs text-[#8696b0]">
          <span>© 2026 未知象限 · Next.js 16 + Cloudflare Workers + Supabase 全栈动态版</span>
          <a href="#" className="font-bold text-[#d8e0ee] no-underline hover:text-white">
            返回顶部 ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
