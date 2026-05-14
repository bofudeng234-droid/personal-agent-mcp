# Product Architecture

## Core Positioning

This project has two layers:

1. Personal MCP Work Agent
2. Vertical OPC Douyin Video Workflow Demo

The Personal MCP Work Agent is the long-term foundation. It understands Buff's profile, capabilities, preferences, work context, collaboration boundaries, approval rules, and future daily workflow memory.

The OPC Douyin workflow is the first visible vertical scenario. It shows how the same agent foundation can help a one-person company turn an idea or Douyin account into an operating workflow for content, traffic, and iteration.

## Layer 1: Personal MCP Work Agent

Purpose:

- Represent Buff in early-stage collaboration communication
- Explain Buff's public profile, capabilities, portfolio, and collaboration style
- Collect business, hiring, and cooperation requests
- Evaluate whether a request fits Buff's current direction
- Generate meeting briefs and handoff summaries
- Coordinate availability without exposing private schedule details
- Keep important actions behind human approval

Current MCP tools:

- `get_public_profile`
- `get_capabilities`
- `get_portfolio`
- `submit_collaboration_request`
- `evaluate_collaboration_fit`
- `get_available_meeting_slots`
- `generate_meeting_brief`
- `handoff_to_human`

Future internal tools:

- Daily plan sync
- Evening summary
- Long-term memory review
- Pending request review
- MCP improvement suggestions
- Approval dashboard

## Layer 2: OPC Douyin Video Workflow

Purpose:

- Help one-person companies turn ideas into content-driven operating workflows
- Diagnose a public Douyin account or user-provided account snapshot
- Generate business positioning
- Generate a seven-day content workflow
- Produce shooting guidance, editing plans, captions, and iteration tasks
- Connect business goals with short-video production

Current MCP tool:

- `generate_opc_video_workflow`

The demo supports two entry paths:

- Idea input: the user describes a business idea, target customer, offer, and goal
- Douyin account input: the user provides a public Douyin profile URL and optional account snapshot

## Why These Layers Belong Together

The OPC workflow should not replace the personal work agent. It should prove the personal work agent can power real vertical workflows.

```text
Personal MCP Work Agent
  -> Profile, memory, tools, approval, collaboration intake
  -> OPC Douyin Workflow
     -> Account diagnosis
     -> Business positioning
     -> Video plan
     -> Shooting guide
     -> Editing plan
     -> Iteration loop
```

## Competition Story

For a Douyin creator or innovation competition, the strongest story is:

> This is not just an AI copywriting tool. It is a work agent for one-person companies. It can understand a founder's business, read public content signals, turn daily work into video material, and make video production part of the company's operating system.

## Boundary Rules

- The agent can use public or user-provided Douyin account information.
- The agent should not access private account data or bypass platform restrictions.
- The agent should not guarantee traffic, followers, leads, revenue, or conversions.
- Finance, tax, legal, customs, and compliance content requires human or professional review.
- Meetings, pricing, contracts, and delivery commitments require Buff's approval.
