import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "../../..");
const webRoot = path.join(projectRoot, "apps/web");
const port = Number(process.env.PORT ?? 8787);

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

async function readRequestBody(request: import("node:http").IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

type AgentChatPayload = {
  localEndpoint?: string;
  localModel?: string;
  [key: string]: unknown;
};

async function callLocalModel(payload: AgentChatPayload): Promise<string> {
  const endpoint =
    payload.localEndpoint ||
    process.env.LOCAL_LLM_CHAT_URL ||
    "http://localhost:11434/v1/chat/completions";
  const model = payload.localModel || process.env.LOCAL_LLM_MODEL || "qwen3:30b";
  const fallbackModel = process.env.LOCAL_LLM_FALLBACK_MODEL || "qwen3:0.6b";

  async function postChatCompletion(selectedModel: string) {
    return fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: selectedModel,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content:
              "你是 Buff 的 OPC 一人公司工作流 Agent。必须用简体中文回答。不要把抖音翻译成 TikTok。请按 Markdown 输出，固定使用这 4 个二级标题：**业务理解**、**抖音账号信号**、**长期视频工作流**、**下一步行动**。每个标题下面用 2-4 条短句或列表，避免整段堆文字。语气要像产品 demo 中的专业 Agent，简洁但具体。不要展示隐藏推理链；可以描述可见的工作步骤和判断依据。不要承诺流量、粉丝、成交或收入结果。财税、法律、报关、合规内容必须提示需要人工或专业审核。"
          },
          {
            role: "user",
            content: JSON.stringify(payload)
          }
        ]
      })
    });
  }

  let response = await postChatCompletion(model);
  if (!response.ok && model !== fallbackModel) {
    response = await postChatCompletion(fallbackModel);
  }

  if (!response.ok) {
    throw new Error(`Local model request failed: ${response.status} ${await response.text()}`);
  }

  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? "";
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);

    if (request.method === "POST" && url.pathname === "/api/agent-chat") {
      const body = await readRequestBody(request);
      const payload = (body ? JSON.parse(body) : {}) as AgentChatPayload;
      try {
        const reply = await callLocalModel(payload);
        response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        response.end(JSON.stringify({ mode: "local-llm", reply }));
      } catch (error) {
        response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        response.end(
          JSON.stringify({
            mode: "fallback",
            reply:
              "本地 LLM 暂时没有连上。静态 Agent 已先生成规则版长期工作流；启动 Ollama 或配置 LOCAL_LLM_CHAT_URL 后可以切换为模型增强。",
            error: error instanceof Error ? error.message : String(error)
          })
        );
      }
      return;
    }

    let filePath = path.join(webRoot, url.pathname === "/" ? "index.html" : url.pathname);
    const resolved = path.resolve(filePath);
    if (!resolved.startsWith(webRoot)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    const stats = await stat(resolved);
    if (stats.isDirectory()) {
      filePath = path.join(resolved, "index.html");
    }
    const content = await readFile(filePath);
    const mimeType = mimeTypes[path.extname(filePath)] ?? "application/octet-stream";
    response.writeHead(200, { "content-type": mimeType });
    response.end(content);
  } catch (error) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end(error instanceof Error ? error.message : "Not found");
  }
});

server.listen(port, () => {
  console.log(`OPC Agent demo running at http://localhost:${port}`);
});
