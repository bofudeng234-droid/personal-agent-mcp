export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatOptions = {
  model?: string;
  baseUrl?: string;
  apiKey?: string;
  temperature?: number;
};

type OpenAIChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export async function chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<string> {
  const baseUrl = options.baseUrl ?? process.env.LOCAL_LLM_BASE_URL ?? "http://localhost:11434/v1";
  const model = options.model ?? process.env.LOCAL_LLM_MODEL ?? "qwen3.5:35b-a3b";
  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(options.apiKey ? { authorization: `Bearer ${options.apiKey}` } : {})
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: options.temperature ?? 0.2
    })
  });

  if (!response.ok) {
    throw new Error(`LLM request failed: ${response.status} ${await response.text()}`);
  }

  const payload = (await response.json()) as OpenAIChatResponse;
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("LLM response did not include message content.");
  }
  return content;
}

export function deepseekOptions(strength: "fast" | "strong" = "fast"): ChatOptions {
  return {
    baseUrl: process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com",
    apiKey: process.env.DEEPSEEK_API_KEY,
    model:
      strength === "strong"
        ? process.env.DEEPSEEK_STRONG_MODEL ?? "deepseek-v4-pro"
        : process.env.DEEPSEEK_FAST_MODEL ?? "deepseek-v4-flash"
  };
}
