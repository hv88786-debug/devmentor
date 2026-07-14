import React from "react";
import { Navigate } from "react-router-dom";

import DevMentorBlueprintResult from "../DevMentorBlueprintResult";
import { useBlueprintStore } from "../store/blueprintStore";

/**
 * Route-level wrapper for the Blueprint Result screen.
 *
 * Reads the generated blueprint from the global store and passes it
 * into the existing `DevMentorBlueprintResult` component as a prop —
 * no changes to that component's markup, styling, or layout, only
 * the data source (see `data` prop / `ResultContext`).
 */
export default function BlueprintResultPage() {
  const blueprint = useBlueprintStore((state) => state.blueprint);

  // Guard against direct navigation to /blueprint with nothing generated yet.
  if (!blueprint) {
    return <Navigate to="/" replace />;
  }

  return <DevMentorBlueprintResult data={blueprint} />;
}
