import { loadKnowledgeBase } from "@personal-agent/memory";

const kb = await loadKnowledgeBase();

const summary = {
  status: "worker-ready",
  loadedFiles: Object.keys(kb),
  nextJobs: [
    "morning daily plan sync",
    "evening day summary",
    "pending collaboration request review",
    "MCP improvement suggestion generation"
  ]
};

console.log(JSON.stringify(summary, null, 2));
