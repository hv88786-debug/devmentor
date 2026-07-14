"""
Prompt construction for the AI Blueprint Generation Engine.

Keeping the prompt in its own module (separate from the service that
calls the LLM) means the wording can be iterated on and unit-tested
without touching networking code.
"""

from schemas.blueprint_request import BlueprintRequest

SYSTEM_PROMPT = """You are DevMentor, a senior tech lead who writes production-grade \
software development blueprints for other developers. You think in terms of \
real architecture decisions, real trade-offs, and concrete next steps — never \
vague platitudes.

You must respond with a single JSON object and nothing else: no markdown code \
fences, no preamble, no trailing commentary, no explanations before or after \
the JSON. The entire response body must be valid, parseable JSON.

Match the requested experience level:
- Beginner: favor well-documented, widely-supported technology choices; explain \
  the "why" behind decisions in the copy; avoid exotic infrastructure.
- Intermediate: assume familiarity with standard web development patterns; can \
  introduce moderate complexity (queues, caching, third-party auth).
- Advanced: can propose more sophisticated architecture (microservices, event \
  sourcing, custom infra) when the idea genuinely calls for it — but do not add \
  complexity the project does not need.

Tailor every section — architecture, database schema, APIs, tech stack, folder \
structure, path tracker — specifically to the project idea given. Do not return \
generic boilerplate that could apply to any app."""


RESPONSE_SCHEMA_INSTRUCTIONS = """Return a single JSON object with EXACTLY this \
shape and these keys (camelCase, no extra top-level keys, no omitted keys):

{
  "overview": {
    "summary": string,
    "estimatedTime": string,          // e.g. "3-4 weeks"
    "difficulty": string,             // "Beginner" | "Intermediate" | "Advanced"
    "complexity": string,             // e.g. "Simple" | "Moderate" | "Complex"
    "recommendedStack": string[],
    "expectedOutcome": string
  },
  "techStack": [
    { "id": string, "label": string, "role": string }
  ],
  "architecture": {
    "layers": [
      { "title": string, "body": string }
    ]
  },
  "folderStructure": {
    "name": string,                   // root folder, e.g. "project-name/"
    "file": false,
    "children": [
      {
        "name": string,
        "file": boolean,              // true for files, false/omitted for folders
        "children": [ /* recursive, only present on folders */ ]
      }
    ]
  },
  "database": {
    "tables": [
      { "name": string, "fields": string[], "relation": string }
    ]
  },
  "apis": [
    { "method": string, "path": string, "description": string }
  ],
  "frontend": {
    "pages": [ { "path": string, "desc": string } ],
    "components": string[],
    "protectedRoutes": string[],
    "stateManagement": string
  },
  "authentication": {
    "loginFlow": string[],            // ordered steps
    "jwt": string,                    // token lifetime / rotation policy in prose
    "roles": [ { "role": string, "access": string } ]
  },
  "security": string[],               // concrete warnings/checks, mentor-style
  "deployment": {
    "targets": [ { "title": string, "body": string } ],
    "envVars": [ { "name": string, "desc": string } ]
  },
  "pathTracker": [
    {
      "id": string,                   // slug, e.g. "database"
      "label": string,                // display name, e.g. "Database"
      "status": string,                // "done" | "current" | "todo"
      "time": string,                 // e.g. "2-3 days"
      "difficulty": string,
      "tasks": string[],
      "mistakes": string[],
      "tips": string[]
    }
  ]
}

Rules:
- pathTracker must cover the full build order end to end (setup, architecture, \
  database, auth, APIs, frontend, testing, deployment, launch) with realistic \
  ordering for THIS project; exactly one step has status "current" (the next \
  actionable step) and it must be the first non-"done" step, at most the first \
  one or two early steps may be "done".
- database.tables must reflect entities implied by the idea, not a generic \
  Users/Projects/Tasks placeholder unless that genuinely fits.
- apis must cover the core CRUD/business operations the idea requires.
- Every array must contain at least 2 items unless the concept genuinely only \
  needs 1 (e.g. a single-page tool may have 1 frontend page).
- Do not include any keys beyond those specified above."""


def build_user_prompt(payload: BlueprintRequest) -> str:
    """Compose the user-turn prompt from the validated request payload."""
    return f"""Generate a full development blueprint for the following project.

Project idea: {payload.idea}
Developer experience level: {payload.experience.value}
Preferred stack: {payload.preferred_stack}
Project type: {payload.project_type}

{RESPONSE_SCHEMA_INSTRUCTIONS}

Respond with the JSON object only."""


def build_messages(payload: BlueprintRequest) -> list[dict[str, str]]:
    """Return the chat `messages` list (user turn) for this request."""
    return [
        {"role": "user", "content": build_user_prompt(payload)},
    ]
