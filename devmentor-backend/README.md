# DevMentor — AI Blueprint Generation Engine

FastAPI backend that turns a raw project idea into a structured,
production-style development blueprint using an LLM.

## Architecture

```
devmentor-backend/
├── main.py                     # FastAPI app entrypoint, CORS, router mount
├── routes/
│   └── blueprint.py             # HTTP layer: validation -> service -> HTTP response
├── services/
│   ├── blueprint_service.py     # Orchestration: prompt -> LLM -> parse -> validate
│   └── llm_client.py            # Thin wrapper around the Groq chat-completions API
├── prompts/
│   └── blueprint_prompt.py      # System prompt + JSON schema instructions
├── schemas/
│   ├── blueprint_request.py     # Pydantic request model
│   └── blueprint_response.py    # Pydantic response model (mirrors frontend shape)
├── utils/
│   ├── config.py                 # Env-var driven settings (pydantic-settings)
│   └── json_extraction.py        # Defensive JSON parsing of LLM output
├── requirements.txt
└── .env.example
```

Each layer only talks to the one below it:
`routes -> services -> (prompts + llm_client)`, with `schemas` and
`utils` used across all layers. Routes never touch the LLM SDK or
prompt text directly.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env and set GROQ_API_KEY
```

## Run

```bash
uvicorn main:app --reload
```

The API is now at `http://localhost:8000`. Interactive docs at
`http://localhost:8000/docs`.

## Endpoint

### `POST /api/blueprint/generate`

**Request body**

```json
{
  "idea": "A real-time chat app with end-to-end encryption for small teams",
  "experience": "Intermediate",
  "preferredStack": "React, FastAPI, Firebase",
  "projectType": "Web app"
}
```

`experience` must be one of `Beginner`, `Intermediate`, `Advanced`.

**Response body** — see `schemas/blueprint_response.py` for the full
typed shape. Top-level keys:

```json
{
  "overview": {},
  "techStack": [],
  "architecture": {},
  "folderStructure": {},
  "database": {},
  "apis": [],
  "frontend": {},
  "authentication": {},
  "security": [],
  "deployment": {},
  "pathTracker": []
}
```

**Error responses**

| Status | Meaning |
|---|---|
| `422` | Request body failed validation (e.g. missing field, empty idea) |
| `503` | LLM call failed, timed out, or returned unparseable/invalid JSON — safe to retry |
| `500` | Unexpected server error (e.g. missing `GROQ_API_KEY`) |

## Configuration (environment variables)

| Variable | Default | Description |
|---|---|---|
| `GROQ_API_KEY` | — (required) | API key for the LLM provider (Groq) |
| `LLM_MODEL` | `openai/gpt-oss-120b` | Model used for blueprint generation |
| `LLM_MAX_TOKENS` | `8192` | Max tokens for the completion |
| `LLM_TEMPERATURE` | `0.4` | Sampling temperature |
| `LLM_TIMEOUT_SECONDS` | `60` | Per-request timeout to the LLM provider |
| `LLM_MAX_RETRIES` | `2` | SDK-level retries on transient failures |
| `APP_ENV` | `development` | Free-text environment label, surfaced at `/health` |
| `ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated list for CORS |
| `RATE_LIMIT_PER_MINUTE` | `10` | Reserved for a rate-limit middleware of your choice |

## Design notes

- **JSON-only contract**: the system prompt instructs the model to return
  raw JSON with no fences or commentary. `utils/json_extraction.py` is a
  defensive fallback that still recovers the JSON object if the model
  wraps it in a code fence or adds a stray sentence.
- **Schema validation**: every LLM response is parsed into
  `BlueprintResponse` (Pydantic). If the model's output doesn't match
  the contract, the API returns a `503` asking the client to retry,
  rather than forwarding malformed data to the frontend.
- **No hardcoded secrets**: all provider config comes from environment
  variables via `pydantic-settings`.
