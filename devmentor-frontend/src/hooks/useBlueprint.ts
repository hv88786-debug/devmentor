/**
 * `useGenerateBlueprint` — the one mutation hook components use to
 * kick off blueprint generation.
 *
 * On success, the blueprint is written into the global store (Zustand)
 * so the Blueprint Result screen can read it without prop drilling and
 * without re-fetching.
 */

import { useMutation, type UseMutationResult } from "@tanstack/react-query";

import { generateBlueprint } from "../api/blueprint";
import type { ApiError } from "../api/client";
import { useBlueprintStore } from "../store/blueprintStore";
import type { BlueprintRequest, BlueprintResponse } from "../types/blueprint";

export function useGenerateBlueprint(): UseMutationResult<
  BlueprintResponse,
  ApiError,
  BlueprintRequest
> {
  const setBlueprint = useBlueprintStore((state) => state.setBlueprint);
  const setError = useBlueprintStore((state) => state.setError);
  const setRequest = useBlueprintStore((state) => state.setRequest);

  return useMutation<BlueprintResponse, ApiError, BlueprintRequest>({
    mutationFn: (payload: BlueprintRequest) => {
      setRequest(payload);
      return generateBlueprint(payload);
    },
    onSuccess: (data) => {
      setBlueprint(data);
    },
    onError: (error) => {
      setError(error.message);
    },
  });
}
