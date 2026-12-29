import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

interface ChatRequestBody {
  prompt?: string;
  modelName?: string;
  modelStrength?: string;
  byok?: {
    baseUrl?: string;
    model?: string;
    apiKey?: string;
  };
}

function buildDemoReply(modelName: string, strength: string, prompt: string): string {
  if (prompt.includes("韦伯")) {
    return `【${modelName} · 服务端流式演示】\n韦伯望远镜主要观测遥远星系的“红移微光”，这些光子落在红外波段。普通玻璃或铝膜对红外光反射率有限，而超薄镀金层能把约 98% 的红外光高效反射进探测器，因此 18 片六边形铍镜都覆盖了一层微米级黄金。\n\n能力侧重：${strength}。`;
  }
  if (prompt.includes("复习计划")) {
    return `【${modelName} · 服务端流式演示】\nDay 1：梳理物理核心公式与典型受力/光学题型，编程过一遍基础语法与易错点；\nDay 2：限时模拟两道综合题 + 手写 2 个数据结构 / API 接口小练习；\nDay 3：复盘卡点，用费曼复述法讲清 3 个关键原理并检查边界情况。\n\n能力侧重：${strength}。`;
  }
  if (prompt.includes("Python") || prompt.includes("列表")) {
    return `【${modelName} · 服务端流式演示】\n列表（list）使用 []，支持增删改；元组（tuple）使用 ()，创建后不可变，内存占用更小，适合存放固定坐标或轨道参数。\n\n示例：\nplanets = ['地球', '火星']  # 可变\ncoord = (39.9, 116.4)     # 不可变\n\n能力侧重：${strength}。`;
  }
  if (prompt.includes("火星")) {
    return `【${modelName} · 服务端流式演示】\n1. 低气压与供氧：火星大气压不足地球 1%，需密闭增压舱与原位制氧（如电解水 / MOXIE）；\n2. 辐射屏蔽：缺乏全球强磁场与臭氧层，需依托地下熔岩管或水墙阻挡宇宙射线；\n3. 能源与水源：昼夜温差大，需要稳定能源供暖并开采极地或地下冰。\n\n能力侧重：${strength}。`;
  }
  return `【${modelName} · 服务端流式演示】\n关于「${prompt}」：\n从「${strength}」的角度出发，建议先明确核心目标与边界条件，再构建最小可验证原型并逐步迭代。\n\n提示：在服务端环境变量配置 AI_API_KEY 或展开下方 BYOK 面板填入 Key 后，本接口将由后端安全代理直连真实大模型。`;
}

function createTextStream(text: string, mode: string) {
  const encoder = new TextEncoder();
  const chunks: string[] = [];
  const step = Math.max(2, Math.ceil(text.length / 42));
  for (let i = 0; i < text.length; i += step) {
    chunks.push(text.slice(i, i + step));
  }

  const stream = new ReadableStream({
    async start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 24));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Chat-Mode": mode,
    },
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as ChatRequestBody;
  const prompt = String(body.prompt || "").trim();
  const modelName = String(body.modelName || "AI 助手");
  const modelStrength = String(body.modelStrength || "综合推理与多模态协作");

  if (!prompt) {
    return new Response("提问内容不能为空", { status: 400 });
  }

  // 优先级 1：用户可选传入 BYOK（由服务端转发，彻底解决浏览器 CORS）
  const useByok = Boolean(body.byok?.apiKey && body.byok?.baseUrl);
  // 优先级 2：服务端环境变量托管密钥（不暴露给前端）
  const useServerKey = !useByok && Boolean(process.env.AI_API_KEY);

  if (useByok || useServerKey) {
    const baseUrl = (useByok ? body.byok!.baseUrl! : process.env.AI_BASE_URL || "https://api.deepseek.com/v1").replace(
      /\/+$/,
      ""
    );
    const apiKey = useByok ? body.byok!.apiKey! : process.env.AI_API_KEY!;
    const model = (useByok ? body.byok!.model : process.env.AI_MODEL) || "deepseek-chat";
    const mode = useByok ? "byok" : "live";

    try {
      const upstream = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          stream: false,
          messages: [
            {
              role: "system",
              content: `你是「未知象限」科学科普平台的对比助手（当前视角：${modelName}，特长：${modelStrength}）。请用清晰简洁的简体中文回答。`,
            },
            { role: "user", content: prompt },
          ],
        }),
      });

      if (!upstream.ok) {
        const errText = await upstream.text().catch(() => "");
        return new Response(`上游大模型接口返回 HTTP ${upstream.status}：${errText.slice(0, 180)}`, {
          status: 502,
          headers: { "X-Chat-Mode": mode },
        });
      }

      const data = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const reply = data.choices?.[0]?.message?.content || "接口未返回文本内容。";
      return createTextStream(reply, mode);
    } catch (err) {
      const message = err instanceof Error ? err.message : "网络请求失败";
      return new Response(`后端代理调用真实 API 失败（${message}），请检查 Base URL、模型 ID 与网络连通性。`, {
        status: 502,
        headers: { "X-Chat-Mode": mode },
      });
    }
  }

  // 优先级 3：无外部 Key 时由后端提供真实分块流式演示输出
  return createTextStream(buildDemoReply(modelName, modelStrength, prompt), "demo");
}
