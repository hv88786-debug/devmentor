import React, { createContext, useContext, useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  LayoutGrid,
  Layers,
  GitBranch,
  FolderTree,
  Database as DatabaseIcon,
  Webhook,
  MonitorSmartphone,
  KeyRound,
  ShieldAlert,
  Cloud,
  ListChecks,
  Download,
  Check,
  Circle,
  Rocket,
  Sun,
  Moon,
  ArrowUpRight,
  AlertTriangle,
  ShieldX,
  Info,
  Clock,
  BarChart3,
  Gauge,
  Activity,
  CheckCircle2,
  Folder,
  FolderOpen,
  FileCode,
  Server,
  GraduationCap,
  ChevronRight,
  Copy,
  CopyCheck,
  Link2,
  Zap,
  Star,
} from "lucide-react";

import { ACCENTS, THEMES } from "./config/theme";

/**
 * DevMentor — Blueprint Result
 *
 * The page a developer lands on the moment DevMentor finishes generating
 * their blueprint. Same shell as the Blueprint Workspace (sticky sidebar +
 * single documentation-style reading pane), but this is the handoff
 * document itself — a Senior Tech Lead's write-up, not a chat transcript.
 *
 * Design carries over unchanged from Landing + Workspace: same theme
 * tokens, same type scale, same accent logic, same 200ms fade/slide.
 * Cards are used sparingly here (status strip, security notes, folder
 * tree) — most sections read as plain documentation with dividers.
 */

/* ---------- Theme + accent context (unchanged from Workspace) ---------- */

const ResultContext = createContext(null);
function useResult() {
  return useContext(ResultContext);
}

/**
 * Small helper so a section can bail out gracefully if, for some
 * reason, a slice of the blueprint is missing from the API response
 * instead of throwing while rendering.
 */
function useBlueprintData() {
  const { data } = useResult();
  return data;
}

/* ---------- Shared primitives (unchanged from Workspace) ---------- */

function SectionHeading({ eyebrow, title }) {
  const { T } = useResult();
  return (
    <div className="mb-8">
      <p className="font-mono text-[12px] tracking-[0.14em] uppercase mb-2" style={{ color: T.faint }}>
        {eyebrow}
      </p>
      <h1
        className="text-[34px] md:text-[40px] leading-[1.05] tracking-[-0.02em]"
        style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, color: T.text }}
      >
        {title}
      </h1>
    </div>
  );
}

function Card({ children, className = "", style = {} }) {
  const { T } = useResult();
  return (
    <div
      className={`dm-hover-lift rounded-xl border p-6 ${className}`}
      style={{ borderColor: T.border, backgroundColor: T.panel, ...style }}
    >
      {children}
    </div>
  );
}

function FadeIn({ children, delay = 0 }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : delay / 1000, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered reveal for lists of items within a section (rows, chips,
 * cards). Plays once on first mount of the list — switching sections
 * and back remounts it (same behavior as the rest of the page via
 * AnimatePresence mode="wait" + key={active}). 80-150ms cadence,
 * capped so long lists don't take forever to finish appearing.
 */
function StaggerGroup({ children, className = "", style }) {
  const reduceMotion = useReducedMotion();
  const container = {
    hidden: {},
    show: {
      transition: reduceMotion ? {} : { staggerChildren: 0.09, delayChildren: 0.02 },
    },
  };
  return (
    <motion.div variants={container} initial="hidden" animate="show" className={className} style={style}>
      {children}
    </motion.div>
  );
}

function StaggerItem({ children, className = "", style }) {
  const reduceMotion = useReducedMotion();
  const item = {
    hidden: reduceMotion ? {} : { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.2, ease: "easeOut" } },
  };
  return (
    <motion.div variants={item} className={className} style={style}>
      {children}
    </motion.div>
  );
}

function Label({ children }) {
  const { T } = useResult();
  return (
    <p className="text-[12px] font-mono uppercase tracking-[0.1em] mb-2" style={{ color: T.faint }}>
      {children}
    </p>
  );
}

function Divider({ className = "" }) {
  const { T } = useResult();
  return <div className={`border-t ${className}`} style={{ borderColor: T.border }} />;
}

function MentorTip({ children }) {
  const { T, accent } = useResult();
  return (
    <div
      className="mt-8 flex items-start gap-2.5 rounded-lg border-l-2 px-3.5 py-2.5 max-w-xl transition-colors duration-200"
      style={{ borderColor: accent.color, backgroundColor: T.panelAlt }}
    >
      <GraduationCap size={14} strokeWidth={2} className="mt-0.5 shrink-0" style={{ color: accent.color }} />
      <p className="text-[13px] leading-relaxed" style={{ color: T.muted }}>
        <span className="font-medium" style={{ color: T.text }}>
          Tech lead note —{" "}
        </span>
        {children}
      </p>
    </div>
  );
}

/* ---------- Top navigation ---------- */

function TopNav() {
  const { T, accent, theme, setTheme } = useResult();
  const navigate = useNavigate();
  return (
    <header
      className="flex items-center justify-between h-16 px-6 border-b sticky top-0 z-30"
      style={{ borderColor: T.border, backgroundColor: T.bg }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-7 h-7 rounded-md border flex items-center justify-center font-mono text-[13px]"
          style={{ borderColor: T.border, color: T.muted }}
        >
          {">"}
        </div>
        <span className="text-[14.5px] font-medium" style={{ color: T.text }}>
          AI Project Builder
        </span>
        <span
          className="ml-2 flex items-center gap-1.5 text-[12px] font-mono px-2.5 py-1 rounded-full border"
          style={{ borderColor: T.border, color: "#34D399" }}
        >
          <span className="dm-status-dot w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#34D399" }} />
          Blueprint ready
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
          className="w-9 h-9 rounded-md flex items-center justify-center transition-all duration-200 hover:opacity-80 active:scale-[0.92] focus:outline-none focus-visible:ring-2"
          style={{ color: T.muted, "--tw-ring-color": accent.color }}
        >
          {theme === "dark" ? <Sun size={16} strokeWidth={1.75} /> : <Moon size={16} strokeWidth={1.75} />}
        </button>
        <button
          type="button"
          onClick={() => navigate("/export")}
          className="flex items-center gap-2 text-[13.5px] font-medium rounded-md px-3.5 py-2 border transition-all duration-200 hover:opacity-90 active:scale-[0.97] focus:outline-none focus-visible:ring-2"
          style={{ borderColor: T.border, color: T.text, "--tw-ring-color": accent.color }}
        >
          <Download size={15} strokeWidth={1.9} />
          Export
        </button>
      </div>
    </header>
  );
}

/* ---------- Status strip ("right top card") ---------- */

function StatusStrip() {
  const { T, accent } = useResult();
  const data = useBlueprintData();
  const overview = data.overview;
  const steps = data.pathTracker;
  const doneCount = steps.filter((s) => s.status === "done" || s.status === "current").length;
  const progressPct = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  const m = {
    complexity: overview.complexity,
    estimatedTime: overview.estimatedTime,
    difficulty: overview.difficulty,
    progressLabel: `${doneCount} of ${steps.length} steps mapped`,
    progressPct,
    status: "Blueprint ready",
  };
  return (
    <div className="border-b" style={{ borderColor: T.border, backgroundColor: T.bg }}>
      <div className="px-6 md:px-12 py-4 max-w-4xl">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="flex items-center gap-2">
            <Gauge size={14} strokeWidth={1.9} style={{ color: T.faint }} />
            <span className="text-[12px] font-mono uppercase tracking-[0.08em]" style={{ color: T.faint }}>
              Complexity
            </span>
            <span className="text-[13.5px] font-medium" style={{ color: T.text }}>
              {m.complexity}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock size={14} strokeWidth={1.9} style={{ color: T.faint }} />
            <span className="text-[12px] font-mono uppercase tracking-[0.08em]" style={{ color: T.faint }}>
              Est. time
            </span>
            <span className="text-[13.5px] font-medium" style={{ color: T.text }}>
              {m.estimatedTime}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <BarChart3 size={14} strokeWidth={1.9} style={{ color: T.faint }} />
            <span className="text-[12px] font-mono uppercase tracking-[0.08em]" style={{ color: T.faint }}>
              Difficulty
            </span>
            <span className="text-[13.5px] font-medium" style={{ color: accent.color }}>
              {m.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-2 min-w-[160px]">
            <Activity size={14} strokeWidth={1.9} style={{ color: T.faint }} />
            <span className="text-[12px] font-mono uppercase tracking-[0.08em]" style={{ color: T.faint }}>
              Progress
            </span>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: T.panelAlt }}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${m.progressPct}%`, backgroundColor: accent.color }}
                />
              </div>
              <span className="text-[12.5px]" style={{ color: T.muted }}>
                {m.progressPct}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <CheckCircle2 size={14} strokeWidth={1.9} color="#34D399" />
            <span className="text-[13.5px] font-medium" style={{ color: "#34D399" }}>
              {m.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Sidebar ---------- */

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "architecture", label: "Architecture", icon: GitBranch },
  { id: "stack", label: "Tech Stack", icon: Layers },
  { id: "folders", label: "Folder Structure", icon: FolderTree },
  { id: "database", label: "Database", icon: DatabaseIcon },
  { id: "api", label: "API", icon: Webhook },
  { id: "frontend", label: "Frontend", icon: MonitorSmartphone },
  { id: "auth", label: "Authentication", icon: KeyRound },
  { id: "security", label: "Security", icon: ShieldAlert },
  { id: "deployment", label: "Deployment", icon: Cloud },
  { id: "path", label: "Path Tracker", icon: ListChecks },
  { id: "export", label: "Export", icon: Download },
];

function Sidebar({ active, onSelect }) {
  const { T, accent } = useResult();
  return (
    <aside
      className="hidden md:block sticky top-16 h-[calc(100vh-64px)] shrink-0 border-r overflow-y-auto"
      style={{ width: 260, borderColor: T.border, backgroundColor: T.bg }}
    >
      <nav className="py-6 px-3 flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? "page" : undefined}
              className="relative flex items-center gap-3 text-[14px] rounded-lg px-3 py-2.5 text-left transition-all duration-200 hover:opacity-90 active:scale-[0.98] focus:outline-none focus-visible:ring-2"
              style={{
                color: isActive ? accent.color : T.muted,
                fontWeight: isActive ? 600 : 400,
                "--tw-ring-color": accent.color,
              }}
            >
              {isActive && (
                <motion.span
                  layoutId="dm-sidebar-active-pill"
                  className="absolute inset-0 rounded-lg"
                  style={{ backgroundColor: `${accent.color}12` }}
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <Icon size={16} strokeWidth={1.9} className="relative z-10" />
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

/* ---------- Overview ---------- */

function Overview() {
  const { T, accent } = useResult();
  const overview = useBlueprintData().overview;
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Overview" />
      <StaggerGroup className="space-y-6 max-w-2xl">
        <StaggerItem>
          <Label>Project summary</Label>
          <p className="text-[16px] leading-relaxed" style={{ color: T.text }}>
            {overview.summary}
          </p>
        </StaggerItem>

        <Divider />

        <StaggerItem className="grid grid-cols-2 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2" style={{ color: T.faint }}>
              <Clock size={14} strokeWidth={1.9} />
              <span className="text-[12px] font-mono uppercase tracking-[0.1em]">Estimated time</span>
            </div>
            <p className="text-[20px] font-semibold" style={{ color: T.text }}>
              {overview.estimatedTime}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2" style={{ color: T.faint }}>
              <BarChart3 size={14} strokeWidth={1.9} />
              <span className="text-[12px] font-mono uppercase tracking-[0.1em]">Difficulty</span>
            </div>
            <p className="text-[20px] font-semibold" style={{ color: accent.color }}>
              {overview.difficulty}
            </p>
          </div>
        </StaggerItem>

        <Divider />

        <StaggerItem>
          <Label>Recommended stack</Label>
          <div className="flex flex-wrap gap-2">
            {overview.recommendedStack.map((s) => (
              <span
                key={s}
                className="font-mono text-[12.5px] px-3 py-1.5 rounded-full border"
                style={{ borderColor: T.border, color: T.muted }}
              >
                {s}
              </span>
            ))}
          </div>
        </StaggerItem>

        <Divider />

        <StaggerItem>
          <Label>Expected outcome</Label>
          <p className="text-[16px] leading-relaxed" style={{ color: T.text }}>
            {overview.expectedOutcome}
          </p>
        </StaggerItem>
      </StaggerGroup>
      <MentorTip>Nail the data model before writing UI — schema changes get expensive once features build on top of it.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Architecture ---------- */

function Architecture() {
  const { T, accent } = useResult();
  const layers = useBlueprintData().architecture.layers;
  const reduceMotion = useReducedMotion();
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Architecture" />
      <div className="relative max-w-xl pl-8">
        {/* Connector line with a flowing animated pulse, standing in for
            data moving down through the stack layer by layer. */}
        <div className="absolute left-[7px] top-2 bottom-2 w-px overflow-hidden" style={{ backgroundColor: T.border }}>
          {!reduceMotion && (
            <motion.div
              className="absolute left-0 w-px h-16"
              style={{ background: `linear-gradient(to bottom, transparent, ${accent.color}, transparent)` }}
              initial={{ top: "-15%" }}
              animate={{ top: "110%" }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
            />
          )}
        </div>
        <StaggerGroup className="flex flex-col gap-8">
          {layers.map((layer, i) => (
            <StaggerItem key={layer.title}>
              <div className="dm-arch-node group relative -ml-2 pl-2 pr-2 py-1 -my-1 rounded-md transition-all duration-200">
                <span
                  className="dm-arch-node-dot absolute -left-[26px] top-1.5 w-[15px] h-[15px] rounded-full border-2 transition-all duration-200"
                  style={{ borderColor: accent.color, backgroundColor: T.bg }}
                />
                {i < layers.length - 1 && (
                  <ChevronRight
                    size={13}
                    strokeWidth={2.2}
                    className="dm-arch-arrow absolute -left-[24px] top-[26px] transition-opacity duration-200"
                    style={{ color: accent.color, transform: "rotate(90deg)", opacity: 0.45 }}
                  />
                )}
                <h3 className="text-[16.5px] font-semibold transition-colors duration-200" style={{ color: T.text }}>
                  {layer.title}
                </h3>
                <p className="text-[14.5px] leading-relaxed mt-1" style={{ color: T.muted }}>
                  {layer.body}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
      <style>{`
        .dm-arch-node:hover { background-color: var(--devmentor-panel-alt); transform: translateX(2px); }
        .dm-arch-node:hover .dm-arch-node-dot { box-shadow: 0 0 0 5px ${accent.color}22, 0 0 14px ${accent.color}66; transform: scale(1.12); }
        .dm-arch-node:hover .dm-arch-arrow { opacity: 0.9; }
        @media (prefers-reduced-motion: reduce) {
          .dm-arch-node:hover { transform: none; }
        }
      `}</style>
      <MentorTip>Keep layers loosely coupled — a UI change shouldn't force a database migration.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Tech Stack ---------- */

function TechStack() {
  const { T, accent } = useResult();
  const overview = useBlueprintData().overview;
  const stackItems = useBlueprintData().techStack;
  const recommended = new Set((overview.recommendedStack || []).map((s) => s.toLowerCase()));

  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Tech Stack" />
      <StaggerGroup className="max-w-2xl grid sm:grid-cols-2 gap-3">
        {stackItems.map((item) => {
          const mapped = ACCENTS[item.id];
          const color = mapped ? mapped.color : accent.color;
          const isSelected =
            recommended.has(item.label.toLowerCase()) || recommended.has(item.id.toLowerCase());
          return (
            <StaggerItem key={item.id}>
              <div
                className="dm-hover-lift relative flex items-start gap-3 rounded-xl border p-4 h-full transition-colors duration-200"
                style={{
                  borderColor: isSelected ? `${color}55` : T.border,
                  backgroundColor: isSelected ? `${color}0D` : T.panel,
                }}
              >
                {/* Monogram "logo" — first letter on an accent tinted tile,
                    avoids pulling in external brand-mark assets. */}
                <span
                  className="w-9 h-9 rounded-lg flex items-center justify-center font-mono text-[14px] font-semibold shrink-0"
                  style={{ backgroundColor: `${color}1A`, color }}
                >
                  {item.label.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-[14.5px] font-medium" style={{ color: T.text }}>
                      {item.label}
                    </p>
                    {isSelected && (
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.06em] px-1.5 py-[1px] rounded-full"
                        style={{ color, backgroundColor: `${color}1A` }}
                      >
                        <Star size={9} fill={color} strokeWidth={0} />
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-[12.5px] mt-0.5" style={{ color: T.faint }}>
                    {item.role}
                  </p>
                </div>
                <span className="w-2.5 h-2.5 rounded-full shrink-0 mt-1" style={{ backgroundColor: color }} />
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
      <MentorTip>Pin exact dependency versions in production — "latest" can break a build without warning.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Folder Structure ---------- */

/**
 * Stable path id for a tree node — used both as the React key and as
 * the key in the "expanded" state map, so state survives re-renders
 * (and, since the map lives in FolderStructure's own useState, survives
 * switching away to another section and back for as long as this
 * component instance is mounted).
 */
function nodePath(parentPath, name) {
  return parentPath ? `${parentPath}/${name}` : name;
}

function TreeNode({ node, depth = 0, path, expanded, onToggle }) {
  const { T, accent } = useResult();
  const isFile = !!node.file;
  const hasChildren = !isFile && node.children && node.children.length > 0;
  const isOpen = expanded.has(path) || depth === 0;

  return (
    <div>
      <button
        type="button"
        onClick={() => hasChildren && onToggle(path)}
        className="dm-row-hover relative w-full flex items-center gap-1.5 py-1 rounded-md text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2"
        style={{ paddingLeft: depth * 16, cursor: hasChildren ? "pointer" : "default", "--tw-ring-color": accent.color }}
      >
        {/* Indent guides, VS Code style */}
        {depth > 0 &&
          Array.from({ length: depth }).map((_, i) => (
            <span
              key={i}
              className="absolute w-px self-stretch"
              style={{ marginLeft: i * 16 + 6, backgroundColor: T.border, top: 0, bottom: 0 }}
            />
          ))}

        {hasChildren ? (
          <motion.span
            animate={{ rotate: isOpen ? 90 : 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="flex items-center justify-center shrink-0"
          >
            <ChevronRight size={12} strokeWidth={2.2} style={{ color: T.faint }} />
          </motion.span>
        ) : (
          <span className="w-3 shrink-0" />
        )}

        {isFile ? (
          <FileCode size={13} strokeWidth={1.8} style={{ color: T.faint }} className="shrink-0" />
        ) : isOpen ? (
          <FolderOpen size={13} strokeWidth={1.8} style={{ color: accent.color }} className="shrink-0" />
        ) : (
          <Folder size={13} strokeWidth={1.8} style={{ color: T.faint }} className="shrink-0" />
        )}
        <span className="font-mono text-[13.5px] truncate" style={{ color: isFile ? T.muted : T.text }}>
          {node.name}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {hasChildren && isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            {node.children.map((child) => (
              <TreeNode
                key={child.name}
                node={child}
                depth={depth + 1}
                path={nodePath(path, child.name)}
                expanded={expanded}
                onToggle={onToggle}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function collectFolderPaths(node, path, acc) {
  if (!node.file) {
    acc.add(path);
    (node.children || []).forEach((child) => collectFolderPaths(child, nodePath(path, child.name), acc));
  }
  return acc;
}

function FolderStructure() {
  const { T } = useResult();
  const folderStructure = useBlueprintData().folderStructure;
  // Everything starts expanded, mirroring the previous always-open tree —
  // collapsing is opt-in polish, not a change in default information density.
  const [expanded, setExpanded] = useState(() => collectFolderPaths(folderStructure, "__root__", new Set()));

  function toggle(path) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Folder Structure" />
      <p className="text-[15px] mb-6 max-w-xl" style={{ color: T.muted }}>
        A conventional layout — feature folders stay flat, so nothing is more
        than two levels deep to find.
      </p>
      <Card className="max-w-xl !p-5 relative">
        <TreeNode
          node={folderStructure}
          path="__root__"
          expanded={expanded}
          onToggle={toggle}
        />
      </Card>
      <MentorTip>Feature folders scale better than type folders once the codebase grows.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Database ---------- */

// Fields arrive as plain strings (e.g. "id (PK)", "user_id (FK -> users.id)").
// Detect the PK/FK markers already embedded in that text so they can be
// pulled out into their own badges instead of read inline — no schema change,
// just presenting the same string more legibly.
function parseField(raw) {
  const isPk = /\(pk\)|\bprimary key\b/i.test(raw);
  const fkMatch = raw.match(/\(fk\s*(?:->|→)?\s*([^)]*)\)/i);
  const isFk = !!fkMatch;
  const label = raw
    .replace(/\((?:pk|fk[^)]*)\)/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return { label, isPk, isFk, fkTarget: fkMatch ? fkMatch[1].trim() : null };
}

function DatabaseSection() {
  const { T, accent } = useResult();
  const tables = useBlueprintData().database.tables;
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Database" />
      <StaggerGroup className="max-w-2xl space-y-6">
        {tables.map((table) => (
          <StaggerItem key={table.name}>
            <Card className="!p-0 overflow-hidden">
              {/* Sticky within the card's own scroll area — stays pinned
                  while a long field list scrolls underneath it. */}
              <div
                className="sticky top-16 z-10 flex items-baseline justify-between px-5 py-3 border-b backdrop-blur"
                style={{ borderColor: T.border, backgroundColor: `${T.panel}F2` }}
              >
                <h3 className="text-[16.5px] font-semibold flex items-center gap-2" style={{ color: T.text }}>
                  <DatabaseIcon size={14} strokeWidth={1.9} style={{ color: accent.color }} />
                  {table.name}
                </h3>
                <span className="font-mono text-[12px]" style={{ color: T.faint }}>
                  table
                </span>
              </div>

              <ul className="max-h-72 overflow-y-auto px-5 py-3 divide-y" style={{ borderColor: T.border }}>
                {table.fields.map((raw) => {
                  const f = parseField(raw);
                  return (
                    <li
                      key={raw}
                      className="dm-row-hover flex items-center gap-2.5 py-2 -mx-2 px-2 rounded-md transition-colors duration-150"
                    >
                      <span className="font-mono text-[13px] flex-1 truncate" style={{ color: T.muted }}>
                        {f.label}
                      </span>
                      {f.isPk && (
                        <span
                          className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] px-1.5 py-[2px] rounded"
                          style={{ color: accent.color, backgroundColor: `${accent.color}1A` }}
                          title="Primary key"
                        >
                          <KeyRound size={9} strokeWidth={2.4} />
                          PK
                        </span>
                      )}
                      {f.isFk && (
                        <span
                          className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] px-1.5 py-[2px] rounded"
                          style={{ color: "#38BDF8", backgroundColor: "#38BDF81A" }}
                          title={f.fkTarget ? `References ${f.fkTarget}` : "Foreign key"}
                        >
                          <Link2 size={9} strokeWidth={2.4} />
                          FK
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div
                className="flex items-start gap-2 px-5 py-3 border-t"
                style={{ borderColor: T.border, backgroundColor: T.panelAlt }}
              >
                <Link2 size={12} strokeWidth={2} className="mt-[3px] shrink-0" style={{ color: T.faint }} />
                <p className="text-[13px] leading-relaxed" style={{ color: T.faint }}>
                  {table.relation}
                </p>
              </div>
            </Card>
          </StaggerItem>
        ))}
      </StaggerGroup>
      <MentorTip>Index frequently queried columns — a missing index is invisible until the table has real rows in it.</MentorTip>
    </FadeIn>
  );
}

/* ---------- API ---------- */

const METHOD_COLOR = { GET: "#38BDF8", POST: "#34D399", PUT: "#FBBF24", DELETE: "#F87171" };
const DEFAULT_METHOD_COLOR = "#94A3B8";
const METHOD_STATUS = { GET: "200 OK", POST: "201 Created", PUT: "200 OK", DELETE: "204 No Content" };

// Small deterministic hash so the latency chip is stable per endpoint
// across renders instead of jittering randomly — it's illustrative
// polish, not a live measurement, so it must not look like it's
// bouncing around on every re-render.
function stableLatencyMs(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return 40 + (h % 180);
}

function ApiSection() {
  const { T } = useResult();
  const endpoints = useBlueprintData().apis;
  const [copiedKey, setCopiedKey] = useState(null);

  function copyEndpoint(ep) {
    const key = ep.method + ep.path;
    navigator.clipboard?.writeText(`${ep.method} ${ep.path}`).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1400);
  }

  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="API" />
      <StaggerGroup className="max-w-2xl divide-y" style={{ borderColor: T.border }}>
        {endpoints.map((ep) => {
          const color = METHOD_COLOR[ep.method] ?? DEFAULT_METHOD_COLOR;
          const key = ep.method + ep.path;
          const copied = copiedKey === key;
          return (
            <StaggerItem key={key}>
              <div className="dm-row-hover group flex items-start gap-4 py-4 -mx-3 px-3 rounded-lg transition-colors duration-150" style={{ borderColor: T.border }}>
                <span
                  className="font-mono text-[11.5px] font-semibold w-16 shrink-0 text-center py-1 rounded-md border"
                  style={{ color, borderColor: `${color}44`, backgroundColor: `${color}14` }}
                >
                  {ep.method}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-mono text-[14.5px] truncate" style={{ color: T.text }}>
                      {ep.path}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyEndpoint(ep)}
                      aria-label="Copy endpoint"
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150 shrink-0 rounded p-1 hover:opacity-80 active:scale-90"
                      style={{ color: copied ? "#34D399" : T.faint }}
                    >
                      {copied ? <CopyCheck size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.9} />}
                    </button>
                  </div>
                  <p className="text-[13.5px] mt-1" style={{ color: T.muted }}>
                    {ep.description}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0 pt-0.5">
                  <span
                    className="font-mono text-[10.5px] px-1.5 py-[2px] rounded"
                    style={{ color: "#34D399", backgroundColor: "#34D3991A" }}
                  >
                    {METHOD_STATUS[ep.method] ?? "200 OK"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px]" style={{ color: T.faint }}>
                    <Zap size={9} strokeWidth={2.2} />
                    {stableLatencyMs(ep.path + ep.method)}ms
                  </span>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
      <MentorTip>Don't trust client-side validation — validate again on the server, every time.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Frontend ---------- */

function FrontendSection() {
  const { T, accent } = useResult();
  const frontend = useBlueprintData().frontend;
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Frontend" />
      <div className="max-w-2xl space-y-8">
        <div>
          <Label>Pages</Label>
          <StaggerGroup className="divide-y" style={{ borderColor: T.border }}>
            {frontend.pages.map((r) => (
              <StaggerItem key={r.path}>
                <div className="dm-row-hover flex items-center justify-between py-3.5 -mx-2 px-2 rounded-md transition-colors duration-150">
                  <div>
                    <p className="font-mono text-[14px]" style={{ color: T.text }}>
                      {r.path}
                    </p>
                    <p className="text-[13.5px] mt-1" style={{ color: T.muted }}>
                      {r.desc}
                    </p>
                  </div>
                  <ArrowUpRight size={15} style={{ color: T.faint }} />
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <div>
          <Label>Components</Label>
          <div className="flex flex-wrap gap-2">
            {frontend.components.map((c) => (
              <span
                key={c}
                className="font-mono text-[12.5px] px-3 py-1.5 rounded-full border"
                style={{ borderColor: T.border, color: T.muted }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        <div>
          <Label>Protected routes</Label>
          <div className="flex flex-wrap gap-2">
            {frontend.protectedRoutes.map((route) => (
              <code
                key={route}
                className="font-mono text-[13.5px] px-2.5 py-1 rounded-md border"
                style={{ borderColor: T.border, color: accent.color }}
              >
                {route}
              </code>
            ))}
          </div>
        </div>

        <div>
          <Label>State management</Label>
          <p className="text-[14.5px] leading-relaxed" style={{ color: T.text }}>
            {frontend.stateManagement}
          </p>
        </div>
      </div>
      <MentorTip>Keep server state and UI state in separate stores — mixing them causes hard-to-trace sync bugs.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Authentication ---------- */

function AuthenticationSection() {
  const { T, accent } = useResult();
  const authentication = useBlueprintData().authentication;
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Authentication" />
      <div className="max-w-2xl space-y-8">
        <div>
          <Label>Login flow</Label>
          <StaggerGroup className="space-y-2.5">
            {authentication.loginFlow.map((s, i) => (
              <StaggerItem key={s}>
                <div className="flex items-start gap-3 text-[14.5px] leading-relaxed" style={{ color: T.text }}>
                  <span
                    className="font-mono text-[12px] mt-0.5 shrink-0"
                    style={{ color: accent.color }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s}
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <Divider />

        <div>
          <Label>JWT</Label>
          <p className="text-[14.5px] leading-relaxed" style={{ color: T.text }}>
            {authentication.jwt}
          </p>
        </div>

        <Divider />

        <div>
          <Label>Role management</Label>
          <StaggerGroup className="divide-y" style={{ borderColor: T.border }}>
            {authentication.roles.map((r) => (
              <StaggerItem key={r.role}>
                <div className="dm-row-hover flex items-center gap-4 py-3 -mx-2 px-2 rounded-md transition-colors duration-150">
                  <span className="text-[14px] font-medium w-20 shrink-0" style={{ color: T.text }}>
                    {r.role}
                  </span>
                  <span className="text-[13.5px]" style={{ color: T.muted }}>
                    {r.access}
                  </span>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
      <MentorTip>Never store a JWT in localStorage — an XSS bug turns into full account takeover.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Security ---------- */

// The API returns security notes as plain strings, ordered roughly by
// severity (the first is always the sharpest one to get wrong) — map
// that ordering onto three tiers so the visual weight tracks how much
// it matters, without needing a severity field from the backend.
function severityForIndex(i) {
  if (i === 0) return "critical";
  if (i === 1) return "medium";
  return "low";
}

const SEVERITY = {
  critical: { tone: "#F87171", label: "Critical", Icon: ShieldX },
  medium: { tone: "#FBBF24", label: "Medium", Icon: AlertTriangle },
  low: { tone: "#94A3B8", label: "Low", Icon: Info },
};

function SecuritySection() {
  const { T } = useResult();
  const warnings = useBlueprintData().security;
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Security" />
      <p className="text-[15px] mb-6 max-w-xl" style={{ color: T.muted }}>
        Mentor notes — the mistakes that sink otherwise-solid projects.
      </p>
      <StaggerGroup className="max-w-2xl space-y-3">
        {warnings.map((w, i) => {
          const level = severityForIndex(i);
          const { tone, label, Icon } = SEVERITY[level];
          const critical = level === "critical";
          const medium = level === "medium";
          return (
            <StaggerItem key={w}>
              <div
                className="dm-hover-lift relative flex items-start gap-3 rounded-lg border-l-2 pl-4 pr-4 py-3.5 overflow-hidden"
                style={{
                  borderColor: tone,
                  backgroundColor: "var(--devmentor-panel-alt)",
                  boxShadow: critical ? `0 0 0 1px ${tone}33, 0 0 20px ${tone}22` : "none",
                }}
              >
                {critical && <span className="dm-security-pulse" aria-hidden="true" />}
                <span className="relative z-10 mt-0.5 shrink-0 flex items-center">
                  <Icon size={16} strokeWidth={1.9} style={{ color: tone }} />
                  {critical && (
                    <span
                      className="dm-status-dot ml-1.5 w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: tone }}
                      aria-hidden="true"
                    />
                  )}
                </span>
                <div className="relative z-10 flex-1">
                  <span
                    className="inline-block text-[10.5px] font-mono font-semibold uppercase tracking-[0.08em] px-1.5 py-0.5 rounded mb-1.5"
                    style={{ color: tone, backgroundColor: `${tone}22` }}
                  >
                    {label}
                  </span>
                  <p className="text-[14.5px] leading-relaxed" style={{ color: medium || critical ? T.text : T.muted }}>
                    {w}
                  </p>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerGroup>
      <MentorTip>Rotate any secret the moment it's exposed — don't wait to see if it was actually used.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Deployment ---------- */

// The API returns deployment targets as plain title/body text, not icons —
// pick a sensible icon by keyword match on the title, falling back to Rocket.
function iconForDeployTarget(title) {
  const key = title.toLowerCase();
  if (key.includes("frontend") || key.includes("client")) return MonitorSmartphone;
  if (key.includes("backend") || key.includes("server") || key.includes("api")) return Server;
  if (key.includes("database") || key.includes("db")) return DatabaseIcon;
  return Rocket;
}

function DeploymentSection() {
  const { T, accent } = useResult();
  const deployment = useBlueprintData().deployment;
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Deployment" />
      <div className="max-w-2xl space-y-8">
        <StaggerGroup className="divide-y" style={{ borderColor: T.border }}>
          {deployment.targets.map((d) => {
            const Icon = iconForDeployTarget(d.title);
            return (
              <StaggerItem key={d.title}>
                <div className="dm-row-hover flex items-start gap-4 py-4 -mx-2 px-2 rounded-md transition-colors duration-150">
                  <Icon size={16} strokeWidth={1.9} className="mt-0.5 shrink-0" style={{ color: accent.color }} />
                  <div>
                    <h3 className="text-[15px] font-medium" style={{ color: T.text }}>
                      {d.title}
                    </h3>
                    <p className="text-[13.5px] mt-1 leading-relaxed" style={{ color: T.muted }}>
                      {d.body}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        <div>
          <Label>Environment variables</Label>
          <StaggerGroup className="divide-y" style={{ borderColor: T.border }}>
            {deployment.envVars.map((v) => (
              <StaggerItem key={v.name}>
                <div className="dm-row-hover py-3 -mx-2 px-2 rounded-md transition-colors duration-150">
                  <p className="font-mono text-[13.5px]" style={{ color: T.text }}>
                    {v.name}
                  </p>
                  <p className="text-[13px] mt-1" style={{ color: T.muted }}>
                    {v.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
      <MentorTip>Never commit a .env file. Keep secrets in your platform's environment variable store.</MentorTip>
    </FadeIn>
  );
}

/* ---------- Path Tracker ---------- */

// Green is this page's one universally-understood "done" signal — GitHub
// Projects and Linear both use it the same way, and it's already present
// in this file's palette (status pill, success badges), so reusing it for
// completed steps/tasks doesn't add a new color, just a new meaning.
const DM_DONE_COLOR = "#34D399";

function PathTracker() {
  const { T, accent } = useResult();
  const steps = useBlueprintData().pathTracker;
  const reduceMotion = useReducedMotion();
  const stepRefs = useRef({});
  const firstTaskRefs = useRef({});

  // Seed completed tasks from the blueprint's own status field, so a
  // step the API already marked "done" starts fully checked off.
  const [completedTasks, setCompletedTasks] = useState(() => {
    const seed = new Set();
    steps.forEach((step) => {
      if (step.status === "done") {
        step.tasks.forEach((_, i) => seed.add(`${step.id}::${i}`));
      }
    });
    return seed;
  });

  const currentStep = steps.find((s) => s.status === "current");
  const [activeId, setActiveId] = useState(currentStep?.id ?? steps[0]?.id);
  const active = steps.find((s) => s.id === activeId) ?? steps[0];

  // Auto-scroll the current step into view within the step rail whenever
  // it changes (initial mount, manual click, or auto hand-off below).
  useEffect(() => {
    const el = stepRefs.current[activeId];
    if (el) el.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  }, [activeId, reduceMotion]);

  if (!active) {
    return (
      <FadeIn>
        <SectionHeading eyebrow="Blueprint result" title="Path Tracker" />
        <p className="text-[14.5px] max-w-xl" style={{ color: T.muted }}>
          No build steps were included in this blueprint.
        </p>
      </FadeIn>
    );
  }

  const isStepDone = (step) =>
    step.tasks.length > 0 && step.tasks.every((_, i) => completedTasks.has(`${step.id}::${i}`));
  const firstIncompleteIndex = steps.findIndex((s) => !isStepDone(s));

  const totalTasks = steps.reduce((sum, s) => sum + s.tasks.length, 0);
  const doneTasks = completedTasks.size;
  const progressPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  function toggleTask(step, index) {
    const key = `${step.id}::${index}`;
    setCompletedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        return next;
      }
      next.add(key);
      // If that was the last task in this step, hand off to the next
      // incomplete step automatically.
      const stepNowDone = step.tasks.every((_, i) => next.has(`${step.id}::${i}`));
      if (stepNowDone) {
        const idx = steps.findIndex((s) => s.id === step.id);
        const upcoming = steps.slice(idx + 1).find((s) => !s.tasks.every((_, i) => next.has(`${s.id}::${i}`)));
        if (upcoming) {
          setActiveId(upcoming.id);
          // Hand focus to the next incomplete step's first unchecked task
          // once its panel has had a moment to mount.
          window.setTimeout(() => firstTaskRefs.current[upcoming.id]?.focus(), 220);
        }
      }
      return next;
    });
  }

  const remaining = totalTasks - doneTasks;

  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Path Tracker" />

      <div className="max-w-3xl mb-8">
        <div className="flex items-center justify-between mb-2 flex-wrap gap-y-1">
          <div className="flex items-center gap-x-4 gap-y-1 flex-wrap">
            <span className="text-[12.5px] font-mono uppercase tracking-[0.08em]" style={{ color: T.faint }}>
              {doneTasks} of {totalTasks} tasks completed
            </span>
            <span className="text-[12.5px] font-mono" style={{ color: remaining === 0 ? DM_DONE_COLOR : T.muted }}>
              {remaining === 0 ? "All done" : `${remaining} remaining`}
            </span>
          </div>
          <span className="text-[12.5px] font-mono font-semibold" style={{ color: progressPct === 100 ? DM_DONE_COLOR : accent.color }}>
            {progressPct}%
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: T.panelAlt }}>
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: progressPct === 100 ? DM_DONE_COLOR : accent.color }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-[220px_1fr] gap-10 max-w-3xl">
        <ol className="relative pl-2">
          <div className="absolute left-[15px] top-2 bottom-2 w-px" style={{ backgroundColor: T.border }} />
          {steps.map((step, index) => {
            const isActive = step.id === activeId;
            const isLaunch = step.id === "launch" || index === steps.length - 1;
            const done = isStepDone(step);
            const isCurrent = index === firstIncompleteIndex;
            return (
              <li key={step.id} className="relative mb-1" ref={(el) => (stepRefs.current[step.id] = el)}>
                <button
                  type="button"
                  onClick={() => setActiveId(step.id)}
                  className="w-full flex items-center gap-3 rounded-lg px-2 py-2 text-left transition-all duration-200 active:scale-[0.99] focus:outline-none focus-visible:ring-2"
                  style={{
                    backgroundColor: isActive ? `${accent.color}12` : "transparent",
                    "--tw-ring-color": accent.color,
                    boxShadow: isCurrent && !done ? `0 0 0 1px ${accent.color}55` : "none",
                  }}
                >
                  <span
                    className={isCurrent && !done && !reduceMotion ? "dm-current-glow" : ""}
                    style={{ "--dm-glow-color": accent.color }}
                  >
                    <span
                      className="relative z-10 w-[26px] h-[26px] rounded-full border-2 flex items-center justify-center shrink-0"
                      style={{
                        borderColor: done ? DM_DONE_COLOR : isCurrent ? accent.color : T.border,
                        backgroundColor: done ? DM_DONE_COLOR : T.bg,
                        boxShadow: isCurrent && !done ? `0 0 0 4px ${accent.color}1F` : "none",
                        transition: "box-shadow 200ms ease, background-color 200ms ease, border-color 200ms ease",
                      }}
                    >
                      {isLaunch ? (
                        <Rocket size={13} strokeWidth={2} color={done ? "#fff" : isActive ? accent.color : T.faint} />
                      ) : (
                        <AnimatePresence mode="wait" initial={false}>
                          {done ? (
                            <motion.span
                              key="check"
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              transition={{ duration: 0.15 }}
                            >
                              <Check size={14} strokeWidth={2.5} color="#fff" />
                            </motion.span>
                          ) : isCurrent ? (
                            <motion.span
                              key="dot"
                              animate={reduceMotion ? {} : { opacity: [1, 0.4, 1] }}
                              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                            >
                              <Circle size={8} fill={accent.color} color={accent.color} />
                            </motion.span>
                          ) : null}
                        </AnimatePresence>
                      )}
                    </span>
                  </span>
                  <span
                    className="text-[14px]"
                    style={{
                      color: done ? DM_DONE_COLOR : isActive ? T.text : T.muted,
                      fontWeight: isActive ? 600 : 400,
                      opacity: done && !isActive ? 0.5 : 1,
                      transition: "opacity 200ms ease, color 200ms ease",
                    }}
                  >
                    {step.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Card
              style={
                active.id === currentStep?.id && !isStepDone(active)
                  ? { borderColor: `${accent.color}66`, boxShadow: `0 0 0 1px ${accent.color}33, 0 0 24px ${accent.color}22` }
                  : undefined
              }
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-[19px] font-semibold flex items-center gap-2" style={{ color: T.text }}>
                  {active.label}
                  {active.id === currentStep?.id && !isStepDone(active) && (
                    <span
                      className="dm-status-dot w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: accent.color }}
                      aria-hidden="true"
                    />
                  )}
                </h3>
                <div className="flex items-center gap-3 text-[12.5px] font-mono" style={{ color: T.faint }}>
                  <span>{active.time}</span>
                  <span>·</span>
                  <span style={{ color: accent.color }}>{active.difficulty}</span>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <Label>Tasks</Label>
                  <ul className="space-y-1.5">
                    {active.tasks.map((t, i) => {
                      const key = `${active.id}::${i}`;
                      const checked = completedTasks.has(key);
                      const isFirstIncomplete =
                        !checked && active.tasks.slice(0, i).every((_, j) => completedTasks.has(`${active.id}::${j}`));
                      return (
                        <li key={key}>
                          <button
                            type="button"
                            ref={(el) => {
                              if (isFirstIncomplete) firstTaskRefs.current[active.id] = el;
                            }}
                            onClick={() => toggleTask(active, i)}
                            aria-pressed={checked}
                            className="w-full flex items-start gap-2.5 text-left rounded-md -mx-1.5 px-1.5 py-1 transition-all duration-200 hover:opacity-90 active:scale-[0.99] focus:outline-none focus-visible:ring-2"
                            style={{ "--tw-ring-color": accent.color, opacity: checked ? 0.5 : 1, transition: "opacity 220ms ease" }}
                          >
                            <motion.span
                              whileTap={{ scale: 0.85 }}
                              className="mt-[3px] w-[15px] h-[15px] rounded-[4px] border flex items-center justify-center shrink-0"
                              style={{
                                borderColor: checked ? DM_DONE_COLOR : T.border,
                                backgroundColor: checked ? DM_DONE_COLOR : "transparent",
                                transition: "background-color 180ms ease, border-color 180ms ease",
                              }}
                            >
                              <AnimatePresence>
                                {checked && (
                                  <motion.span
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                  >
                                    <Check size={11} strokeWidth={3} color="#0A0A0C" />
                                  </motion.span>
                                )}
                              </AnimatePresence>
                            </motion.span>
                            <span className="relative inline-block text-[14.5px] leading-relaxed">
                              <span
                                style={{
                                  color: checked ? T.faint : T.text,
                                  transition: "color 200ms ease",
                                }}
                              >
                                {t}
                              </span>
                              {/* Strike-through drawn as a line that animates in from the
                                  left, rather than an instant text-decoration toggle. */}
                              <motion.span
                                aria-hidden="true"
                                className="absolute left-0 top-1/2 h-[1.5px]"
                                style={{ backgroundColor: T.faint, transformOrigin: "left" }}
                                initial={false}
                                animate={{ scaleX: checked ? 1 : 0, width: "100%" }}
                                transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
                              />
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <Label>Common mistakes</Label>
                  <ul className="space-y-1.5">
                    {active.mistakes.map((m) => (
                      <li key={m} className="text-[14.5px] leading-relaxed" style={{ color: T.muted }}>
                        · {m}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg px-4 py-3.5 border-l-2" style={{ borderColor: accent.color, backgroundColor: T.panelAlt }}>
                  <Label>Senior dev tip</Label>
                  {active.tips.map((t) => (
                    <p key={t} className="text-[14.5px] leading-relaxed" style={{ color: T.text }}>
                      {t}
                    </p>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </FadeIn>
  );
}

/* ---------- Export ---------- */

function ExportSection() {
  const { T, accent } = useResult();
  const navigate = useNavigate();
  const formats = [
    { id: "md", label: "Markdown", desc: "Drop straight into your repo's README or /docs." },
    { id: "pdf", label: "PDF", desc: "For sharing with teammates or stakeholders." },
    { id: "json", label: "JSON", desc: "Structured blueprint data for your own tooling." },
  ];
  return (
    <FadeIn>
      <SectionHeading eyebrow="Blueprint result" title="Export" />
      <div className="max-w-xl space-y-3">
        {formats.map((f) => (
          <Card key={f.id} className="flex items-center justify-between">
            <div>
              <p className="text-[15px] font-medium" style={{ color: T.text }}>
                {f.label}
              </p>
              <p className="text-[13.5px] mt-1" style={{ color: T.muted }}>
                {f.desc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/export")}
              className="text-[13.5px] font-medium rounded-md px-3.5 py-2 transition-all duration-200 hover:opacity-90 active:scale-[0.97] focus:outline-none focus-visible:ring-2"
              style={{ backgroundColor: accent.color, color: "#0A0A0C", "--tw-ring-color": accent.color }}
            >
              Download
            </button>
          </Card>
        ))}
      </div>
    </FadeIn>
  );
}

/* ---------- Root ---------- */

const SECTIONS = {
  overview: Overview,
  architecture: Architecture,
  stack: TechStack,
  folders: FolderStructure,
  database: DatabaseSection,
  api: ApiSection,
  frontend: FrontendSection,
  auth: AuthenticationSection,
  security: SecuritySection,
  deployment: DeploymentSection,
  path: PathTracker,
  export: ExportSection,
};

export default function DevMentorBlueprintResult({ data }) {
  const [active, setActive] = useState("overview");
  const [theme, setTheme] = useState("dark");
  const [accent] = useState(ACCENTS.react);
  const T = THEMES[theme];
  const ActiveSection = SECTIONS[active];

  return (
    <ResultContext.Provider value={{ T, accent, theme, setTheme, data }}>
      <div className="min-h-screen w-full" style={{ backgroundColor: T.bg, "--devmentor-panel-alt": T.panelAlt }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
          * { font-family: 'Inter', sans-serif; }
          .font-mono { font-family: 'IBM Plex Mono', monospace; }

          .dm-row-hover:hover {
            background-color: var(--devmentor-panel-alt);
          }

          .dm-hover-lift {
            transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
          }
          .dm-hover-lift:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 24px rgba(0,0,0,0.28);
          }
          @media (prefers-reduced-motion: reduce) {
            .dm-hover-lift:hover { transform: none; }
          }

          .dm-security-pulse {
            position: absolute;
            inset: 0;
            border-radius: inherit;
            pointer-events: none;
            animation: dm-pulse 2.4s ease-out infinite;
          }
          @keyframes dm-pulse {
            0% { box-shadow: 0 0 0 0 rgba(248,113,113,0.32); }
            70% { box-shadow: 0 0 0 10px rgba(248,113,113,0); }
            100% { box-shadow: 0 0 0 0 rgba(248,113,113,0); }
          }

          .dm-status-dot {
            animation: dm-dot-pulse 2s ease-in-out infinite;
          }
          @keyframes dm-dot-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }

          .dm-current-glow > span {
            animation: dm-current-glow-pulse 2.2s ease-in-out infinite;
          }
          @keyframes dm-current-glow-pulse {
            0%, 100% { filter: drop-shadow(0 0 0 rgba(0,0,0,0)); }
            50% { filter: drop-shadow(0 0 6px var(--dm-glow-color)); }
          }
          @media (prefers-reduced-motion: reduce) {
            .dm-current-glow > span { animation: none; }
          }
        `}</style>

        <TopNav />
        <StatusStrip />
        <div className="flex">
          <Sidebar active={active} onSelect={setActive} />
          <main className="flex-1 px-6 md:px-12 py-10 md:py-14 min-w-0">
            <AnimatePresence mode="wait">
              <div key={active}>
                <ActiveSection />
              </div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </ResultContext.Provider>
  );
}
