# OPC Douyin Video Workflow Demo

## One-Sentence Pitch

Give every one-person company an agent that can turn an idea into a repeatable Douyin-oriented video workflow: what to shoot, how to shoot, how to cut, how to publish, and how to iterate.

## Target User

An OPC owner or aspiring solo founder who has an idea, skill, service, or small business direction, but does not know how to turn it into daily content, traffic, and an operating workflow.

## Demo Goal

Show that Buff's personal MCP/Agent system can become an OPC operating layer. The user provides an idea, and the agent creates a practical workflow that connects business setup, short-video production, and iteration.

## Demo Input

The demo should ask for:

- Business idea
- Optional Douyin profile URL
- Optional account snapshot: bio, recent video topics, visible follower/like counts, common comment questions, content style
- Target customer
- Product or service being offered
- Current stage: idea, validation, already selling, or operating
- Available time per week
- Available shooting resources: phone, screen recording, existing footage, product photos, team member, location
- Desired content style: expert, founder diary, case study, tutorial, behind-the-scenes, comparison, or customer FAQ
- Main goal: exposure, leads, trust building, recruitment, sales, or investor attention

## Demo Output

The agent should generate:

- Douyin account diagnosis if a profile URL or account snapshot is provided
- OPC positioning summary
- Ideal customer profile
- First 30-day Douyin video operating plan
- Shooting checklist for each video
- Hook and opening line
- Shot list
- Editing plan
- Subtitle and caption draft
- Publishing checklist
- Iteration metrics to watch
- Weekly iteration loop
- Long-term service roadmap
- Follow-up tasks for the user's personal agent

## MVP Flow

```text
User idea or Douyin profile URL
  -> Agent asks key questions or summarizes account signals
  -> Agent diagnoses current account positioning
  -> Agent generates OPC positioning
  -> Agent creates first 30-day video operating plan
  -> Agent writes shooting instructions
  -> Agent creates an edit decision list
  -> Agent exports a creator workflow brief
  -> Human records footage
  -> Agent prepares next editing/publishing steps
  -> Agent reads feedback and updates the next cycle
```

## What The Demo Should Not Depend On Yet

- Real Douyin API access
- Automatic upload to Douyin
- Fully automated video editing
- Guaranteed traffic prediction
- Real tax, legal, customs, or accounting advice
- Unapproved scraping of private or restricted account data

These can be later stages. The first demo should prove the workflow concept clearly.

## Strong Demo Scenario

Use Buff's family business as the example OPC support service:

> A person wants to start a one-person consulting business, but only has an idea. The agent helps define the service, explains what operations need to be prepared, generates a Douyin content plan, gives shooting instructions, and creates the first week of video scripts.

This scenario highlights:

- OPC setup experience
- Finance and tax workflow awareness
- Agent workflow design
- Douyin-facing content production
- Buff's ability to turn an idea into an operating loop

## Product Hook

The core hook is not "AI writes copy." The hook is:

> Every OPC gets a work agent, and video becomes part of its daily operating system.

The agent does not just write content. It connects business goals, daily work, video capture, editing, publishing, and iteration.

## Phase 1 Features

- Local profile and capability base
- OPC idea intake or Douyin profile URL intake
- Manual/AI-assisted Douyin account snapshot analysis
- 30-day content workflow generation
- Weekly iteration workflow generation
- Shooting instruction generation
- Editing plan generation
- MCP tool for `generate_opc_video_workflow`
- Human approval before external claims or professional advice

## Phase 2 Features

- Upload raw footage
- Browser-assisted public profile capture
- Recent video title/frame/comment summary ingestion
- Generate edit decision list from uploaded clips
- Use FFmpeg or a video editing API to produce rough cuts
- Generate subtitles
- Store performance metrics manually
- Iterate next week's content plan based on results

## Phase 3 Features

- Real content calendar
- Douyin analytics ingestion if available
- Team collaboration workflow
- Finance/tax professional handoff workflow
- Industry-specific OPC templates
