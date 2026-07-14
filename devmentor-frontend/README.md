# DevMentor — Frontend/Backend Integration

Connects the existing Landing / Generating / Blueprint Result screens
to the FastAPI `POST /api/blueprint/generate` endpoint. No component's
markup, styling, or layout was redesigned — only data sources and
navigation were wired in.

## File structure

```
src/
├── types/
│   └── blueprint.ts          # Request/response types, mirrors the backend schema
├── api/
│   ├── client.ts               # Reusable Axios instance + ApiError normalization
│   └── blueprint.ts            # generateBlueprint() — the one HTTP call
├── hooks/
│   └── useBlueprint.ts         # useGenerateBlueprint() — TanStack Query mutation
├── store/
│   └── blueprintStore.ts       # Zustand — global blueprint/request/status state
├── screens/
│   └── GeneratingScreen.jsx    # Loading / retry screen (see note below)
├── pages/
│   └── BlueprintResultPage.tsx # Reads store, passes data into BlueprintResult
├── queryClient.ts               # QueryClient instance
├── App.tsx                      # Router + QueryClientProvider wiring
├── DevMentorLanding.jsx          # Existing component — only handleGenerate changed
└── DevMentorBlueprintResult.jsx  # Existing component — only data source changed
```

## What changed in each existing component, and why

**`DevMentorLanding.jsx`** — `Hero`'s `handleGenerate` no longer does a fake
`setTimeout`. It now calls `useGenerateBlueprint()` with the submitted idea
and selected stack chip, then navigates to `/generating`. No JSX, styling,
or layout was touched — only the function body and two imports.

**`DevMentorBlueprintResult.jsx`** — every section (`Overview`,
`Architecture`, `TechStack`, `FolderStructure`, `Database`, `API`,
`Frontend`, `Authentication`, `Security`, `Deployment`, `PathTracker`,
`StatusStrip`) previously read from a hardcoded const (`TABLES`,
`STEPS`, `FOLDER_TREE`, etc.). Those consts were removed and each
section now reads the same shape from the `data` prop via context.
The component now takes one prop — `<DevMentorBlueprintResult data={blueprint} />`
— everything else is unchanged.

## Assumption worth knowing about

The Landing page's form only collects an **idea** and a single **tech
stack chip** — there's no `experience` or `projectType` input in the
existing UI, but the backend requires both. `Hero.handleGenerate`
currently sends fixed defaults:

```js
experience: "Intermediate",
projectType: "Web app",
```

If/when the UI adds real inputs for these, only `handleGenerate` needs
to change — nothing else in the integration layer does.

## About the Generating screen

No dedicated "AI Generating" screen component was included among the
files provided for this task. `screens/GeneratingScreen.jsx` reuses
the exact same theme tokens as Landing (same ink/panel/border/accent,
same font stack) so it doesn't introduce a new visual language, and
implements the required loading / success-redirect / retry-on-failure
states. **If the real app already has a purpose-built generating
screen elsewhere in the codebase, swap this file for that one** — just
keep the same three branches (`status === "loading"`, `"success"`,
`"error"`) so the wiring to the mutation and store still works.

## Flow

1. `DevMentorLanding` → user types an idea, picks a stack chip, clicks
   Generate → `useGenerateBlueprint().mutate(payload)` fires, then
   `navigate("/generating")`.
2. `GeneratingScreen` renders while `status === "loading"`. On success
   the store's `status` flips to `"success"` and the screen redirects
   to `/blueprint`. On failure it shows "Failed to generate blueprint.
   Please try again." with a **Retry** button that re-calls `mutate`
   with the same stored request.
3. `BlueprintResultPage` reads `blueprint` from the store and renders
   the unmodified `DevMentorBlueprintResult` with it. Direct navigation
   to `/blueprint` with nothing generated redirects home.

## Setup

```bash
npm install axios @tanstack/react-query zustand react-router-dom
cp .env.example .env   # point VITE_API_BASE_URL at your backend
```

Mount `<App />` (from `src/App.tsx`) at your app's entry point in
place of whatever currently renders `DevMentorLanding` directly — it
already wraps everything in `QueryClientProvider` and `BrowserRouter`.
If your project already has its own router/provider setup, take the
three `<Route>` entries from `App.tsx` and add them to your existing
router instead of using this file wholesale.

## Error handling

- **Network/timeout failures** (`ApiError.isNetworkError`) and
  **5xx/other server errors** both land in the same UI state — the
  clean "Failed to generate blueprint. Please try again." retry
  screen — since the user's remedy is the same either way (retry).
- The Axios client has a 30s timeout (`api/client.ts`,
  `DEFAULT_TIMEOUT_MS`) — adjust if blueprint generation typically
  takes longer.
