import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import {
  type CollaborationRecord,
  type CollaborationRequestInput,
  makeRequestId
} from "@personal-agent/schemas";

export type KnowledgeBase = {
  profile: string;
  capabilities: string;
  portfolio: string;
  preferences: string;
  projects: string;
  rules: string;
};

type AvailabilitySlot = {
  start: string;
  end: string;
};

export type Availability = {
  timezone: string;
  slots: AvailabilitySlot[];
};

const DATA_FILES = {
  profile: "profile.md",
  capabilities: "capabilities.md",
  portfolio: "portfolio.md",
  preferences: "preferences.md",
  projects: "projects.md",
  rules: "rules.md"
} as const;

export function resolveProjectRoot(start = process.cwd()): string {
  if (process.env.PERSONAL_AGENT_ROOT) {
    return process.env.PERSONAL_AGENT_ROOT;
  }

  let current = start;
  for (let i = 0; i < 6; i += 1) {
    if (existsSync(path.join(current, "data", "profile.md"))) {
      return current;
    }
    current = path.dirname(current);
  }

  return start;
}

export function resolveDataDir(): string {
  return process.env.PERSONAL_AGENT_DATA_DIR ?? path.join(resolveProjectRoot(), "data");
}

export function resolveStorageDir(): string {
  return process.env.PERSONAL_AGENT_STORAGE_DIR ?? path.join(resolveProjectRoot(), "storage");
}

async function readTextFile(filePath: string): Promise<string> {
  return readFile(filePath, "utf8");
}

export async function loadKnowledgeBase(): Promise<KnowledgeBase> {
  const dataDir = resolveDataDir();
  const entries = await Promise.all(
    Object.entries(DATA_FILES).map(async ([key, fileName]) => {
      const content = await readTextFile(path.join(dataDir, fileName));
      return [key, content] as const;
    })
  );

  return Object.fromEntries(entries) as KnowledgeBase;
}

export async function loadAvailability(): Promise<Availability> {
  const content = await readTextFile(path.join(resolveDataDir(), "availability.mock.json"));
  return JSON.parse(content) as Availability;
}

export async function saveCollaborationRequest(
  input: CollaborationRequestInput
): Promise<CollaborationRecord> {
  const record: CollaborationRecord = {
    ...input,
    id: makeRequestId(),
    createdAt: new Date().toISOString(),
    status: "needs_review"
  };

  const requestDir = path.join(resolveStorageDir(), "requests");
  await mkdir(requestDir, { recursive: true });
  await writeFile(path.join(requestDir, `${record.id}.json`), JSON.stringify(record, null, 2), "utf8");
  return record;
}

export async function loadCollaborationRequest(id: string): Promise<CollaborationRecord> {
  const requestPath = path.join(resolveStorageDir(), "requests", `${id}.json`);
  const content = await readTextFile(requestPath);
  return JSON.parse(content) as CollaborationRecord;
}
