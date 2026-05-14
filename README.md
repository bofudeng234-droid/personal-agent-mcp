# Personal Agent MCP

Local-first personal work agent prototype.

This project is meant to become the private brain behind a public-facing MCP/API layer. The first version focuses on a safe loop:

1. Read your public profile, capabilities, portfolio, preferences, and current projects from local Markdown files.
2. Accept collaboration requests through MCP tools.
3. Evaluate fit with conservative rules.
4. Generate meeting prep and handoff summaries.
5. Keep external commitments behind an approval gate.

## First Local Run

Install dependencies:

```bash
npm install
```

Run the MCP server:

```bash
npm run dev:mcp
```

Run the daily worker placeholder:

```bash
npm run dev:worker
```

## Model Strategy

- Local default: Ollama + MLX on Apple Silicon, using a 30B-class MoE model such as Qwen3.5 35B-A3B.
- Cloud fallback: DeepSeek V4 Flash for routine hard tasks, DeepSeek V4 Pro for high-value reasoning and long context.
- Approval mode: all external actions start as drafts until approved by you.

## Current Tools

- `get_public_profile`
- `get_capabilities`
- `get_portfolio`
- `submit_collaboration_request`
- `evaluate_collaboration_fit`
- `get_available_meeting_slots`
- `generate_meeting_brief`
- `handoff_to_human`
- `generate_opc_video_workflow`

## Product Layers

This project keeps two layers:

- Core personal MCP work agent: understands Buff and handles collaboration intake, scheduling preparation, memory, and approval workflows.
- First vertical demo: OPC Douyin video workflow, which turns an idea or Douyin profile signal into an OPC positioning and video production workflow.

See `docs/product-architecture.md` and `docs/opc-douyin-demo.md`.

## Static Demo Page

Open `apps/web/index.html` in a browser to try the first OPC Douyin workflow demo page.

For local LLM proxy mode:

```bash
npm run dev:web
```

Then open:

```text
http://localhost:8787
```

The demo server proxies `/api/agent-chat` to a local OpenAI-compatible endpoint. By default it tries:

```text
http://localhost:11434/v1/chat/completions
```

## Data Files

Edit the Markdown files in `data/` to teach the agent about you:

- `profile.md`
- `capabilities.md`
- `portfolio.md`
- `preferences.md`
- `projects.md`
- `rules.md`
- `availability.mock.json`
