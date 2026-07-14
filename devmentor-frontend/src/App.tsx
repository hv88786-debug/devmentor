import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "./queryClient";
import { ErrorBoundary } from "./components/ErrorBoundary";
import DevMentorLanding from "./DevMentorLanding";
import GeneratingScreen from "./screens/GeneratingScreen";
import BlueprintResultPage from "./pages/BlueprintResultPage";
import ExportCenterPage from "./pages/ExportCenterPage";
import NotFoundPage from "./pages/NotFoundPage";

/**
 * Root application shell.
 *
 * Flow: Landing ("/") -> Generating ("/generating") -> Blueprint
 * Result ("/blueprint") -> Export Center ("/export"). Each existing
 * screen component is rendered as-is; only routing and data wiring
 * live here. Wrapped in an ErrorBoundary so a render-time error in
 * any one screen doesn't blank the whole page, and any unmatched
 * path falls through to a 404 instead of rendering nothing.
 */
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<DevMentorLanding />} />
            <Route path="/generating" element={<GeneratingScreen />} />
            <Route path="/blueprint" element={<BlueprintResultPage />} />
            <Route path="/export" element={<ExportCenterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
