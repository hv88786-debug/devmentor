# DevMentor — Production Audit & Deployment Guide

This is the result of a full production audit of the DevMentor app
(Landing → Generating → Blueprint Result → Export Center). No UI was
redesigned and no new pages/features were added — every change below
either fixes a real bug, closes a security/robustness gap, or adds the
deployment configuration needed to actually ship the app.

```
.
├── devmentor-frontend/     # Vite + React + TS SPA
├── devmentor-backend/      # FastAPI service
```

Each project has its own detailed `README.md`. This file covers what
changed and how the two deploy together.

## What was fixed

### Backend (`devmentor-backend/`)

1. **Dependency bug that broke every blueprint request** — `anthropic==0.34.2`
   passes a `proxies` kwarg to `httpx` that recent `httpx` (0.28+) removed,
   so an unpinned install failed with a `500` on the very first LLM call.
   Pinned `httpx==0.27.2` in `requirements.txt`. Verified end-to-end against
   the real `api.anthropic.com` (confirmed the request now reaches the
   provider instead of crashing locally).
2. **Rate limiting was configured but never enforced** — `RATE_LIMIT_PER_MINUTE`
   existed in settings but no middleware read it. Added `slowapi`,
   applied it to `POST /api/blueprint/generate`, verified a 3rd request
   within the window returns `429`.
3. **Validation errors returned an object the frontend couldn't render** —
   FastAPI's default 422 body is `{"detail": [{...}, ...]}` (a list of
   objects), but the frontend's `ApiError` expects a string. Added a
   `RequestValidationError` handler that flattens it to
   `{"detail": "field: message"}`.
2. **Internal errors/secrets could leak to clients** — raw Anthropic
   exception text (including request IDs) and the literal "ANTHROPIC_API_KEY
   is not set" message were both being forwarded in HTTP responses. Both
   are now logged server-side only; the client gets a generic, safe message.
   A global `Exception` handler also now catches anything unhandled and
   returns a masked `500` instead of a stack trace.
4. **No security headers, no compression** — added `X-Content-Type-Options`,
   `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` (+ HSTS in
   production) and `GZipMiddleware`.
5. **API docs exposed in production** — `/docs`, `/redoc`, `/openapi.json`
   now only mount when `APP_ENV != "production"`.
6. Added `render.yaml` for one-click Render deployment.

Full detail in `devmentor-backend/README.md` under "Production hardening".

### Frontend (`devmentor-frontend/`)

1. **No buildable project existed** — the integration layer shipped with
   a partial `package.json` (dependencies only, no scripts/devDependencies)
   and no `vite.config.ts`, `tsconfig*.json`, `index.html`, `main.tsx`,
   or Tailwind/PostCSS config. Built out the full scaffold and confirmed
   `npm install && npm run build` succeeds and `npm run preview` serves
   the real build.
2. **A render-time error anywhere would blank the whole page** — added
   a top-level `ErrorBoundary` and a `NotFoundPage` for unmatched routes
   (previously any URL outside the 4 known routes rendered nothing).
3. **Error messages didn't differentiate status codes** — `api/client.ts`
   now has explicit fallback messages for `400/401/403/404/429/5xx`,
   distinguishes timeout vs. offline vs. unreachable, and no longer risks
   rendering `[object Object]` if a proxy returns a non-JSON error page.
4. **API responses weren't validated client-side** — `generateBlueprint()`
   now checks the response has all expected top-level keys before it's
   allowed to reach the store/UI, so a truncated/malformed payload fails
   cleanly with a message instead of crashing a section deep in the render tree.
5. **934 KB single JS bundle** — `jsPDF` (which bundles `html2canvas`) and
   `JSZip` were imported statically and shipped to every page even though
   they're only used when exporting. Switched to dynamic `import()` inside
   `blueprintExport.ts`; the initial bundle dropped to ~444 KB (gzip ~141 KB)
   with the export libraries split into on-demand chunks. Verified with a
   real production build.
6. **Two dead header links** — `href="#"` on the GitHub icon and "Launch app"
   caused an unexpected scroll-to-top on click. Fixed to no-op / scroll-to-
   and-focus the idea input respectively (no fabricated destination URL
   invented for the GitHub link, since none was provided).
7. Added `vercel.json` (SPA rewrite + security headers + asset caching).

Full detail in `devmentor-frontend/README.md`.

### Verified, not changed

- No `console.log`/`TODO`/`FIXME`/dead code found in the wired
  integration layer or the two main screen components.
- No unused imports found (checked programmatically against every
  `lucide-react` import in the three largest components).
- No `dangerouslySetInnerHTML`, `eval`, or other XSS-prone patterns.
- Export Center and Blueprint Result already had `aria-label`s on
  icon-only buttons and visible focus rings throughout.
- The "Path Tracker" step in the required test flow (Landing → Generate
  → Loading → Blueprint → **Path Tracker** → Export) is a sidebar section
  *inside* the Blueprint Result page, not a separate route — it was
  already fully wired and interactive. The two standalone files
  `DevMentorWorkspace.jsx` and `DevMentorPathTracker.jsx` in the original
  upload are earlier design iterations that were superseded by this
  merged single-page layout; they were intentionally **not** wired into
  routing, per the "no new pages" constraint.

## Local development

```bash
# Terminal 1 — backend
cd devmentor-backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set ANTHROPIC_API_KEY
uvicorn main:app --reload

# Terminal 2 — frontend
cd devmentor-frontend
npm install
cp .env.example .env   # VITE_API_BASE_URL=http://localhost:8000
npm run dev
```

Open `http://localhost:5173`.

## Production deployment

**Backend → Render**
1. Push this repo, connect it in the Render dashboard as a Blueprint
   (uses `devmentor-backend/render.yaml`), or deploy manually with:
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
2. Set `ANTHROPIC_API_KEY` in the Render dashboard (never commit it).
3. Set `ALLOWED_ORIGINS` to your real Vercel URL once you have it.

**Frontend → Vercel**
1. Import this repo in Vercel, set the project root to `devmentor-frontend/`.
2. Framework preset: Vite. Build command `npm run build`, output `dist`
   (already declared in `vercel.json`).
3. Set `VITE_API_BASE_URL` to your deployed Render URL.
4. Redeploy the backend's `ALLOWED_ORIGINS` to include the final Vercel
   domain (CORS is allow-listed, not wildcarded).

## Manual smoke test (matches the required test flow)

1. **Landing** — enter an idea (10+ characters), pick a stack chip, click
   Generate.
2. **Generating** — loading state shows; on a backend/network failure,
   the Retry button re-submits the same idea.
3. **Blueprint Result** — sidebar navigates between all 12 sections in
   place, including **Path Tracker** (per-step tasks/mistakes/tips) and
   Export.
4. **Export Center** — Markdown, PDF, JSON, and ZIP downloads all produce
   real files from the live blueprint; export history persists across a
   refresh.
5. Navigate directly to `/blueprint` or `/export` with no blueprint
   generated → redirected to `/`. Navigate to a random path → 404 page.
