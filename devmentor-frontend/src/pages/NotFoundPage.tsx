import React from "react";
import { Link } from "react-router-dom";

import { INK, ACCENT } from "../config/theme";

/**
 * Shown for any route that doesn't match one of the four known
 * screens (`/`, `/generating`, `/blueprint`, `/export`). Previously
 * any unmatched URL rendered nothing.
 */
export default function NotFoundPage() {
  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-6 text-center"
      style={{ backgroundColor: INK }}
    >
      <span className="font-mono text-[14px] text-slate-500">404</span>
      <h1 className="mt-3 text-[28px] font-semibold text-slate-100">
        Page not found.
      </h1>
      <p className="mt-3 text-[15px] text-slate-400 max-w-md">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link
        to="/"
        className="mt-7 px-5 py-2.5 rounded-lg text-[14px] font-medium text-white transition-opacity duration-200 hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C]"
        style={{ backgroundColor: ACCENT }}
      >
        Back to home
      </Link>
    </div>
  );
}
