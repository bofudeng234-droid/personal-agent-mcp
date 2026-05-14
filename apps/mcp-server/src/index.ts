import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  loadAvailability,
  loadCollaborationRequest,
  loadKnowledgeBase,
  saveCollaborationRequest
} from "@personal-agent/memory";
import { collaborationRequestSchema } from "@personal-agent/schemas";
import { evaluateFit } from "./fit.js";
import { opcVideoWorkflowSchema, opcVideoWorkflowShape } from "@personal-agent/schemas";
import { generateOpcVideoWorkflow } from "./opc-workflow.js";

const server = new McpServer({
  name: "personal-agent-mcp",
  version: "0.1.0"
});

function textResponse(text: string) {
  return {
    content: [
      {
        type: "text" as const,
        text
      }
    ]
  };
}

function jsonResponse(value: unknown) {
  return textResponse(JSON.stringify(value, null, 2));
}

server.tool("get_public_profile", "Read the public profile summary.", {}, async () => {
  const kb = await loadKnowledgeBase();
  return textResponse(kb.profile);
});

server.tool("get_capabilities", "Read public capability categories and fit boundaries.", {}, async () => {
  const kb = await loadKnowledgeBase();
  return textResponse(kb.capabilities);
});

server.tool("get_portfolio", "Read public portfolio summaries.", {}, async () => {
  const kb = await loadKnowledgeBase();
  return textResponse(kb.portfolio);
});

server.tool(
  "submit_collaboration_request",
  "Submit a business, hiring, or collaboration request for approval-gated review.",
  collaborationRequestSchema.shape,
  async (input) => {
    const request = collaborationRequestSchema.parse(input);
    const record = await saveCollaborationRequest(request);
    const evaluation = evaluateFit(record);
    return jsonResponse({
      requestId: record.id,
      status: record.status,
      evaluation,
      message: "Request saved for human review. No meeting or commitment has been confirmed."
    });
  }
);

server.tool(
  "evaluate_collaboration_fit",
  "Evaluate whether a saved collaboration request fits the user's current direction.",
  {
    requestId: z.string().min(1)
  },
  async ({ requestId }) => {
    const record = await loadCollaborationRequest(requestId);
    return jsonResponse({
      request: record,
      evaluation: evaluateFit(record)
    });
  }
);

server.tool("get_available_meeting_slots", "Return high-level mock availability windows.", {}, async () => {
  const availability = await loadAvailability();
  return jsonResponse({
    timezone: availability.timezone,
    slots: availability.slots,
    policy: "These are availability windows only. They do not reveal private calendar details and require approval before confirmation."
  });
});

server.tool(
  "generate_meeting_brief",
  "Generate a concise meeting prep brief from a saved request.",
  {
    requestId: z.string().min(1)
  },
  async ({ requestId }) => {
    const record = await loadCollaborationRequest(requestId);
    const evaluation = evaluateFit(record);
    return jsonResponse({
      title: `Meeting brief for ${record.name}`,
      request: {
        name: record.name,
        organization: record.organization,
        topic: record.topic,
        description: record.description,
        timeline: record.timeline,
        budgetRange: record.budgetRange
      },
      evaluation,
      suggestedAgenda: [
        "Clarify the desired outcome and success criteria.",
        "Confirm timeline, stakeholders, and constraints.",
        "Identify whether this is consulting, implementation, or long-term collaboration.",
        "Decide whether to continue, decline, or request more context."
      ],
      approvalStatus: "Human approval required before scheduling or external confirmation."
    });
  }
);

server.tool(
  "handoff_to_human",
  "Create a human-review handoff summary for a saved request.",
  {
    requestId: z.string().min(1)
  },
  async ({ requestId }) => {
    const record = await loadCollaborationRequest(requestId);
    const evaluation = evaluateFit(record);
    return jsonResponse({
      handoff: {
        requestId: record.id,
        from: record.name,
        topic: record.topic,
        recommendation: evaluation.recommendation,
        score: evaluation.score,
        suggestedNextStep: evaluation.suggestedNextStep
      },
      note: "Review this before any response that confirms time, price, scope, or availability."
    });
  }
);

server.tool(
  "generate_opc_video_workflow",
  "Generate an OPC short-video workflow for idea validation, shooting guidance, editing planning, and iteration.",
  opcVideoWorkflowShape,
  async (input) => {
    const workflowInput = opcVideoWorkflowSchema.parse(input);
    return jsonResponse(generateOpcVideoWorkflow(workflowInput));
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
