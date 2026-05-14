# Architecture

## Roles

The system has two distinct roles:

- Internal personal agent: understands your work, plans, preferences, projects, and approval boundaries.
- External MCP server: exposes a narrow, safe interface for collaborators and other agents.

## Layers

```text
External client / collaborator
  -> MCP server
  -> Personal agent workflow
  -> Memory and profile data
  -> Calendar, email, Notion, GitHub integrations
  -> Approval gate
```

## Safety Defaults

- Do not expose private schedule details.
- Do not confirm meetings without approval.
- Do not quote private notes directly to external users.
- Do not make pricing, contract, or employment commitments without approval.
- Always produce a short handoff summary when human review is needed.

## Build Order

1. Local Markdown knowledge base.
2. MCP server with safe read tools.
3. Collaboration request intake.
4. Fit evaluation and meeting brief generation.
5. Approval dashboard.
6. Real calendar and email integrations.
7. Long-term memory and MCP improvement suggestions.
