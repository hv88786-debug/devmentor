/**
 * Derives the "project" facts the Export Center displays (name,
 * tagline, stack, checklist, completion) from the real blueprint
 * response — the backend has no dedicated project-name field, so a
 * short slug is derived from the original idea text instead of the
 * static `PROJECT` constant the design mock shipped with.
 */

import type { BlueprintRequest, BlueprintResponse } from "../types/blueprint";

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface ProjectMeta {
  name: string;
  tagline: string;
  stack: string[];
  time: string;
  difficulty: string;
  complexity: string;
  completion: number;
  readyToBuild: boolean;
  checklist: ChecklistItem[];
}

const STOP_WORDS = new Set([
  "a", "an", "the", "for", "with", "of", "to", "and", "that",
  "this", "in", "on", "your", "my", "our", "build", "app",
]);

function slugifyIdea(idea: string): string {
  const words = idea
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .split(/\s+/)
    .filter((w) => w && !STOP_WORDS.has(w));

  const slug = words.slice(0, 4).join("-");
  return slug || "untitled-project";
}

export function buildChecklist(blueprint: BlueprintResponse): ChecklistItem[] {
  return [
    {
      id: "architecture",
      label: "Architecture complete",
      done: blueprint.architecture.layers.length > 0,
    },
    {
      id: "database",
      label: "Database planned",
      done: blueprint.database.tables.length > 0,
    },
    {
      id: "apis",
      label: "APIs documented",
      done: blueprint.apis.length > 0,
    },
    {
      id: "security",
      label: "Security reviewed",
      done: blueprint.security.length > 0,
    },
    {
      id: "deployment",
      label: "Deployment ready",
      done: blueprint.deployment.targets.length > 0,
    },
  ];
}

export function deriveProjectMeta(
  blueprint: BlueprintResponse,
  request: BlueprintRequest | null
): ProjectMeta {
  const checklist = buildChecklist(blueprint);
  const completion =
    checklist.length > 0
      ? Math.round(
          (checklist.filter((c) => c.done).length / checklist.length) * 100
        )
      : 0;

  const stack =
    blueprint.techStack.length > 0
      ? blueprint.techStack.map((t) => t.label)
      : blueprint.overview.recommendedStack;

  return {
    name: request?.idea ? slugifyIdea(request.idea) : "untitled-project",
    tagline: blueprint.overview.summary,
    stack,
    time: blueprint.overview.estimatedTime,
    difficulty: blueprint.overview.difficulty,
    complexity: blueprint.overview.complexity,
    completion,
    readyToBuild: completion === 100,
    checklist,
  };
}
