/**
 * API module for blueprint generation.
 *
 * Thin wrapper around the backend's single endpoint. Hooks (React
 * Query) call into this module; this module is the only place that
 * knows the request/response HTTP shape.
 */

import { apiClient, ApiError, toApiError } from "./client";
import type { BlueprintRequest, BlueprintResponse } from "../types/blueprint";

const GENERATE_BLUEPRINT_PATH = "/api/blueprint/generate";

/** Every top-level key a well-formed BlueprintResponse must have. A
 * truncated or malformed payload (e.g. a proxy timeout that returns a
 * partial body) should fail here with a clear message instead of
 * crashing deep inside a section's render tree. */
const REQUIRED_BLUEPRINT_KEYS: (keyof BlueprintResponse)[] = [
  "overview",
  "techStack",
  "architecture",
  "folderStructure",
  "database",
  "apis",
  "frontend",
  "authentication",
  "security",
  "deployment",
  "pathTracker",
];

function assertValidBlueprint(
  data: unknown
): asserts data is BlueprintResponse {
  if (typeof data !== "object" || data === null) {
    throw new ApiError(
      "The server returned an unexpected response. Please try again.",
      null,
      false
    );
  }
  const missing = REQUIRED_BLUEPRINT_KEYS.filter(
    (key) => !(key in (data as Record<string, unknown>))
  );
  if (missing.length > 0) {
    throw new ApiError(
      "The generated blueprint was incomplete. Please try again.",
      null,
      false
    );
  }
}

/**
 * Calls `POST /api/blueprint/generate` and returns the parsed blueprint.
 * Throws an `ApiError` on any network, timeout, server, or malformed-
 * response error.
 */
export async function generateBlueprint(
  payload: BlueprintRequest
): Promise<BlueprintResponse> {
  try {
    const { data } = await apiClient.post<BlueprintResponse>(
      GENERATE_BLUEPRINT_PATH,
      payload
    );
    assertValidBlueprint(data);
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw toApiError(error);
  }
}
