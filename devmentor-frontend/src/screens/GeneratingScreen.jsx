import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, RefreshCw } from "lucide-react";

import { useGenerateBlueprint } from "../hooks/useBlueprint";
import { useBlueprintStore } from "../store/blueprintStore";
import { INK, PANEL, BORDER, ACCENT } from "../config/theme";

/**
 * DevMentor — AI Generating screen.
 *
 * NOTE: no dedicated "AI Generating" screen component was included in
 * the uploaded files, so this reuses the exact same theme tokens as
 * the Landing page (same ink/panel/border/accent, same font stack) so
 * it drops in without introducing a new visual language. If the real
 * app already has a purpose-built generating screen elsewhere in the
 * codebase, swap this component out for that one and keep the same
 * wiring below (the loading/success/error branches).
 */

export default function GeneratingScreen() {
  const navigate = useNavigate();
  const mutation = useGenerateBlueprint();
  const request = useBlueprintStore((state) => state.request);
  const status = useBlueprintStore((state) => state.status);

  // No idea was submitted (e.g. direct navigation to this route) — bounce home.
  useEffect(() => {
    if (!request) {
      navigate("/", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  // Generation finished — hand off to the Blueprint Result screen.
  useEffect(() => {
    if (status === "success") {
      navigate("/blueprint", { replace: true });
    }
  }, [status, navigate]);

  function handleRetry() {
    if (request) {
      mutation.mutate(request);
    }
  }

  if (!request) {
    return null;
  }

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center px-6"
      style={{ backgroundColor: INK }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
        * { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
      `}</style>

      <div className="max-w-md w-full text-center">
        {status === "error" ? (
          <>
            <div
              className="mx-auto mb-6 w-12 h-12 rounded-full border flex items-center justify-center"
              style={{ borderColor: BORDER, backgroundColor: PANEL }}
            >
              <RefreshCw size={18} strokeWidth={1.9} className="text-slate-400" />
            </div>
            <h1
              className="text-[22px] text-slate-50 tracking-[-0.01em]"
              style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600 }}
            >
              Failed to generate blueprint.
            </h1>
            <p className="mt-2 text-[14.5px] text-slate-400">Please try again.</p>

            <button
              type="button"
              onClick={handleRetry}
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-[14.5px] font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: ACCENT,
                color: "#0A0A0C",
                "--tw-ring-color": ACCENT,
              }}
            >
              <RefreshCw size={15} strokeWidth={2} />
              Retry
            </button>
          </>
        ) : (
          <>
            <div
              className="mx-auto mb-6 w-12 h-12 rounded-full border flex items-center justify-center"
              style={{ borderColor: BORDER, backgroundColor: PANEL }}
            >
              <Loader2 size={18} strokeWidth={1.9} className="animate-spin" style={{ color: ACCENT }} />
            </div>
            <h1
              className="text-[22px] text-slate-50 tracking-[-0.01em]"
              style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600 }}
            >
              Generating your blueprint…
            </h1>
            <p className="mt-2 text-[14.5px] text-slate-400">
              Mapping architecture, database, and build order for your idea.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
