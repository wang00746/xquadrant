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
        await new Promise((r) => setTimeout(r, 18));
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

  if (!prompt) {
    return new Response("提问内容不能为空", { status: 400 });
  }

  const useByok = Boolean(body.byok?.apiKey && body.byok?.baseUrl);
  const useServerKey = !useByok && Boolean(process.env.AI_API_KEY);

  if (!useByok && !useServerKey) {
    return new Response(
      "未配置大模型 API Key。请在页面下方填入你自己的兼容 API Key（仅当前会话有效，不保存）后发起真实对话。",
      {
        status: 400,
        headers: { "X-Chat-Mode": "unconfigured" },
      }
    );
  }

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
            content: "你是一个准确、克制、客观的中文科普与技术助手。请用清晰简洁的简体中文回答；不确定之处如实说明。",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => "");
      return new Response(`上游大模型接口返回 HTTP ${upstream.status}：${errText.slice(0, 200)}`, {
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
    return new Response(`调用模型接口失败（${message}），请检查 Base URL、模型 ID 与网络连通性。`, {
      status: 502,
      headers: { "X-Chat-Mode": mode },
    });
  }
}
