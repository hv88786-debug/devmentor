import React, { useMemo } from "react";
import { Navigate } from "react-router-dom";

import DevMentorExportCenter from "../DevMentorExportCenter";
import { useBlueprintStore } from "../store/blueprintStore";
import { deriveProjectMeta } from "../utils/projectMeta";

/**
 * Route-level wrapper for the Export Center screen.
 *
 * Reads the generated blueprint (and the original request, used to
 * derive a project name) from the global store and passes both into
 * the existing `DevMentorExportCenter` component as props — no
 * changes to that component's markup or styling, only the data
 * source, mirroring `BlueprintResultPage`.
 */
export default function ExportCenterPage() {
  const blueprint = useBlueprintStore((state) => state.blueprint);
  const request = useBlueprintStore((state) => state.request);

  const meta = useMemo(
    () => (blueprint ? deriveProjectMeta(blueprint, request) : null),
    [blueprint, request]
  );

  // Guard against direct navigation to /export with nothing generated yet.
  if (!blueprint || !meta) {
    return <Navigate to="/" replace />;
  }

  return <DevMentorExportCenter data={blueprint} meta={meta} />;
}
