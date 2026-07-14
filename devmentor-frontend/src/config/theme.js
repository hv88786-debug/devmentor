/**
 * Shared design tokens.
 *
 * These values were previously duplicated verbatim across several
 * screens (Landing, Generating, NotFound, ErrorBoundary, Blueprint
 * Result, Export Center). Centralizing them here removes that
 * duplication with no visual or behavioral change — every consumer
 * still resolves to the exact same colors.
 */

// Single-accent tokens used by the simpler screens (Landing,
// Generating, NotFound, ErrorBoundary).
export const INK = "#0A0A0C";
export const PANEL = "#111216";
export const BORDER = "rgba(255,255,255,0.08)";
export const ACCENT = "#4F6BFF";

// Multi-brand accent map used by the Blueprint Result and Export
// Center screens (selectable per tech-stack chip).
export const ACCENTS = {
  react: { id: "react", label: "React", color: "#22D3EE" },
  python: { id: "python", label: "Python", color: "#34D399" },
  prisma: { id: "prisma", label: "Prisma", color: "#A78BFA" },
  docker: { id: "docker", label: "Docker", color: "#38BDF8" },
};

// Dark/light theme palettes used by the Blueprint Result and Export
// Center screens.
export const THEMES = {
  dark: {
    bg: "#0A0A0C",
    panel: "#111216",
    panelAlt: "#0D0E11",
    border: "rgba(255,255,255,0.08)",
    text: "#F1F5F9",
    muted: "#94A3B8",
    faint: "#5B6472",
  },
  light: {
    bg: "#F7F8FA",
    panel: "#FFFFFF",
    panelAlt: "#F1F3F6",
    border: "rgba(15,23,42,0.08)",
    text: "#0F172A",
    muted: "#475569",
    faint: "#94A3B8",
  },
};
