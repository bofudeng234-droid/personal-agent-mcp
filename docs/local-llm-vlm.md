# Local LLM / VLM Plan

## Recommended Local Stack

For Buff's M5 Max 128GB MacBook:

- Ollama with MLX backend when available
- Local LLM: Qwen 30B-class MoE or similar for daily agent reasoning
- Smaller local model: 7B/14B for fast classification and summaries
- Local VLM: Qwen2.5-VL / Qwen3-VL class model when available in the local runtime
- Cloud fallback: DeepSeek V4 Flash/Pro for harder reasoning or long-context planning

## Demo Server

Run:

```bash
npm run dev:web
```

Open:

```text
http://localhost:8787
```

The server serves `apps/web` and exposes:

```text
POST /api/agent-chat
```

It forwards the current conversation and generated workflow to a local OpenAI-compatible chat endpoint.

Default:

```text
LOCAL_LLM_CHAT_URL=http://localhost:11434/v1/chat/completions
LOCAL_LLM_MODEL=qwen3:30b
```

For a quick smoke test, use:

```text
LOCAL_LLM_MODEL=qwen3:0.6b
```

For better quality on Buff's M5 Max 128GB, keep:

```text
LOCAL_LLM_MODEL=qwen3:30b
```

## VLM Hook

The web demo already accepts uploaded account screenshots. In the static version it records image file names as account signals.

Next implementation step:

- Convert uploaded screenshots to base64 in the browser
- Send them to a local `/api/analyze-account-image` endpoint
- Call a local VLM
- Extract public account signals:
  - profile bio
  - visible content style
  - cover text themes
  - comment questions from screenshots
  - visual consistency
  - content gaps

## Important Boundaries

- Only use public or user-provided account information.
- Do not bypass Douyin platform restrictions.
- Do not claim official Douyin analytics unless the user has authorized and connected them.
- Do not guarantee traffic, followers, leads, conversion, or revenue.
- Finance, tax, legal, customs, and compliance outputs require human review.
