/**
 * The backend currently exposes exactly one endpoint:
 * `POST /api/blueprint/generate` (see `routes/blueprint.py`). There is
 * no share-link service and no GitHub integration, so those Export
 * Center actions cannot do real work yet.
 *
 * Rather than call endpoints that don't exist (and fail unpredictably)
 * or fake success, the UI reads these flags and disables the action
 * with an honest explanation. Flip a flag to `true` once the matching
 * backend route ships.
 */
export const BACKEND_CAPABILITIES = {
  shareLink: false,
  github: false,
} as const;
