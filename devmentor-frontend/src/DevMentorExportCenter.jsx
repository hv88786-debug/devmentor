import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Sun,
  Moon,
  FileText,
  FileJson,
  FileType,
  Link2,
  Copy,
  Archive,
  Github,
  CheckCircle2,
  Circle,
  Clock,
  BarChart3,
  Loader2,
  Check,
  Lock,
  AlertTriangle,
  X,
  Inbox,
} from "lucide-react";

import { useExportHistoryStore } from "./store/exportHistoryStore";
import { exportBlueprint } from "./utils/blueprintExport";
import { buildBlueprintMarkdown } from "./utils/blueprintMarkdown";
import { formatBytes, formatRelativeTime } from "./utils/format";
import { BACKEND_CAPABILITIES } from "./config/backendCapabilities";
import { ACCENTS, THEMES } from "./config/theme";

/**
 * DevMentor — Export Center
 *
 * The final screen: the blueprint is built out, and this page hands it
 * over as a real deliverable. Same shell as every prior screen — same
 * theme tokens, type scale, accent logic, 200ms fade. No sidebar here;
 * it's a single scrollable document, top to bottom, like the last page
 * of a spec instead of another workspace view.
 *
 * Every export/share action on this screen does real work against the
 * live blueprint passed in via `data`: Markdown/JSON/PDF/ZIP are
 * generated client-side and downloaded for real, "Copy blueprint"
 * copies the real Markdown to the clipboard, and export history is
 * persisted to localStorage. Share-link and GitHub actions are
 * disabled (not faked) because the backend doesn't support them yet —
 * see `config/backendCapabilities.ts`.
 */

/* ---------- Theme + accent context (unchanged) ---------- */

const ExportContext = createContext(null);
function useExport() {
  return useContext(ExportContext);
}

/* ---------- Shared primitives (unchanged) ---------- */

function SectionHeading({ eyebrow, title }) {
  const { T } = useExport();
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
  const { T } = useExport();
  return (
    <div
      className={`dm-hover-lift rounded-xl border p-6 ${className}`}
      style={{ borderColor: T.border, backgroundColor: T.panel, ...style }}
    >
      {children}
    </div>
  );
}

function FadeIn({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: delay / 1000, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Label({ children }) {
  const { T } = useExport();
  return (
    <p className="text-[12px] font-mono uppercase tracking-[0.1em] mb-2" style={{ color: T.faint }}>
      {children}
    </p>
  );
}

function Divider({ className = "" }) {
  const { T } = useExport();
  return <div className={`border-t ${className}`} style={{ borderColor: T.border }} />;
}

/* ---------- Toasts ---------- */
/*
 * Lightweight toast layer for export/share confirmations. Purely a
 * presentation concern — it never originates a success/failure state
 * itself, it just surfaces the same status the calling button already
 * computed, so it can't drift out of sync with what actually happened.
 */

const ToastContext = createContext(null);
function useToast() {
  return useContext(ToastContext);
}

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (toast) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setToasts((t) => [...t, { id, tone: "success", ...toast }]);
      window.setTimeout(() => dismiss(id), toast.duration ?? 3200);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function ToastViewport({ toasts, onDismiss }) {
  const { T } = useExport();
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col-reverse gap-2 pointer-events-none">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97, transition: { duration: 0.15 } }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="dm-hover-lift pointer-events-auto flex items-center gap-2.5 rounded-lg border pl-3 pr-2.5 py-2.5 shadow-lg min-w-[240px] max-w-sm"
            style={{ borderColor: T.border, backgroundColor: T.panel }}
          >
            {t.tone === "error" ? (
              <AlertTriangle size={15} strokeWidth={2.25} style={{ color: "#F87171" }} className="shrink-0" />
            ) : (
              <CheckCircle2 size={15} strokeWidth={2.25} style={{ color: "#34D399" }} className="shrink-0" />
            )}
            <span className="text-[13.5px] leading-snug flex-1" style={{ color: T.text }}>
              {t.message}
            </span>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
              className="shrink-0 w-6 h-6 rounded-md flex items-center justify-center transition-all duration-200 hover:opacity-100 active:scale-90"
              style={{ color: T.faint, opacity: 0.7 }}
            >
              <X size={13} strokeWidth={2} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Ripple (click feedback for interactive buttons) ---------- */

function useRipple() {
  const [ripples, setRipples] = useState([]);

  const addRipple = useCallback((e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.6;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setRipples((r) => [
      ...r,
      {
        id,
        size,
        x: e.clientX - rect.left - size / 2,
        y: e.clientY - rect.top - size / 2,
      },
    ]);
    window.setTimeout(() => {
      setRipples((r) => r.filter((rp) => rp.id !== id));
    }, 560);
  }, []);

  const rippleLayer = (
    <span className="dm-ripple-layer" aria-hidden="true">
      {ripples.map((r) => (
        <span key={r.id} className="dm-ripple" style={{ width: r.size, height: r.size, left: r.x, top: r.y }} />
      ))}
    </span>
  );

  return { addRipple, rippleLayer };
}

/* ---------- Tooltip ---------- */

function Tooltip({ label, children, disabled = false }) {
  const { T } = useExport();
  const [show, setShow] = useState(false);
  if (disabled || !label) return children;
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3, transition: { duration: 0.12 } }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="dm-tooltip"
            style={{ backgroundColor: T.panelAlt, color: T.text, borderColor: T.border }}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

/* ---------- Empty state ---------- */

function EmptyState({ icon: Icon = Inbox, title, message, actionLabel, onAction, actionBusy = false }) {
  const { T, accent } = useExport();
  const { addRipple, rippleLayer } = useRipple();
  return (
    <div
      className="dm-hover-lift flex flex-col items-center text-center gap-3 rounded-xl border border-dashed px-6 py-10"
      style={{ borderColor: T.border, backgroundColor: T.panelAlt }}
    >
      <div
        className="w-11 h-11 rounded-lg border flex items-center justify-center"
        style={{ borderColor: T.border, backgroundColor: T.panel }}
      >
        <Icon size={18} strokeWidth={1.75} style={{ color: T.faint }} />
      </div>
      <div>
        <p className="text-[14.5px] font-medium" style={{ color: T.text }}>
          {title}
        </p>
        <p className="text-[13px] mt-1 max-w-xs" style={{ color: T.faint }}>
          {message}
        </p>
      </div>
      {actionLabel && (
        <button
          type="button"
          onMouseDown={addRipple}
          onClick={onAction}
          disabled={actionBusy}
          className="dm-btn relative overflow-visible flex items-center gap-1.5 text-[13px] font-medium rounded-md px-3.5 py-2 mt-1 transition-all duration-200 hover:-translate-y-[1px] hover:shadow-md active:translate-y-0 active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2"
          style={{ backgroundColor: accent.color, color: "#0A0A0C", "--tw-ring-color": accent.color }}
        >
          {rippleLayer}
          {actionBusy ? (
            <Loader2 size={13} className="animate-spin" strokeWidth={2.5} />
          ) : (
            <Download size={13} strokeWidth={2} />
          )}
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/* ---------- Top navigation ---------- */

function TopNav() {
  const { T, accent, theme, setTheme, meta } = useExport();
  const { addRipple, rippleLayer } = useRipple();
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
          style={{ borderColor: T.border, color: meta.readyToBuild ? "#34D399" : "#F59E0B" }}
        >
          <span
            className="dm-status-dot w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: meta.readyToBuild ? "#34D399" : "#F59E0B" }}
          />
          {meta.readyToBuild ? "Blueprint complete" : "Blueprint in progress"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Tooltip label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          <button
            type="button"
            onMouseDown={addRipple}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="relative w-9 h-9 rounded-md flex items-center justify-center transition-all duration-200 hover:opacity-100 hover:-translate-y-[1px] active:scale-[0.9] focus:outline-none focus-visible:ring-2"
            style={{ color: T.muted, opacity: 0.85, "--tw-ring-color": accent.color }}
          >
            {rippleLayer}
            <AnimatePresence mode="wait" initial={false}>
              {theme === "dark" ? (
                <motion.span
                  key="sun"
                  initial={{ opacity: 0, rotate: -60, scale: 0.6 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 60, scale: 0.6 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center justify-center"
                >
                  <Sun size={16} strokeWidth={1.75} />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ opacity: 0, rotate: 60, scale: 0.6 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -60, scale: 0.6 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center justify-center"
                >
                  <Moon size={16} strokeWidth={1.75} />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </Tooltip>
      </div>
    </header>
  );
}

/* ---------- Project summary ---------- */

function ProjectSummary() {
  const { T, accent, meta } = useExport();
  return (
    <FadeIn>
      <Card>
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2
              className="text-[22px] leading-tight"
              style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, color: T.text }}
            >
              {meta.name}
            </h2>
            <p className="text-[14px] mt-1" style={{ color: T.muted }}>
              {meta.tagline}
            </p>
          </div>
          <span
            className="flex items-center gap-1.5 text-[12px] font-mono px-2.5 py-1.5 rounded-full border shrink-0"
            style={{ borderColor: T.border, color: meta.readyToBuild ? "#34D399" : "#F59E0B" }}
          >
            {meta.readyToBuild ? (
              <CheckCircle2 size={13} strokeWidth={2} />
            ) : (
              <AlertTriangle size={13} strokeWidth={2} />
            )}
            {meta.readyToBuild ? "Ready to build" : "Blueprint incomplete"}
          </span>
        </div>

        <Divider />

        <div className="grid grid-cols-3 gap-6 py-6">
          <div>
            <div className="flex items-center gap-2 mb-2" style={{ color: T.faint }}>
              <Clock size={13} strokeWidth={1.9} />
              <span className="text-[11.5px] font-mono uppercase tracking-[0.08em]">Est. time</span>
            </div>
            <p className="text-[17px] font-semibold" style={{ color: T.text }}>
              {meta.time}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2" style={{ color: T.faint }}>
              <BarChart3 size={13} strokeWidth={1.9} />
              <span className="text-[11.5px] font-mono uppercase tracking-[0.08em]">Difficulty</span>
            </div>
            <p className="text-[17px] font-semibold" style={{ color: accent.color }}>
              {meta.difficulty}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2" style={{ color: T.faint }}>
              <CheckCircle2 size={13} strokeWidth={1.9} />
              <span className="text-[11.5px] font-mono uppercase tracking-[0.08em]">Completion</span>
            </div>
            <p className="text-[17px] font-semibold" style={{ color: T.text }}>
              {meta.completion}%
            </p>
          </div>
        </div>

        <Divider />

        <div className="pt-6">
          <Label>Tech stack</Label>
          <div className="flex flex-wrap gap-2">
            {meta.stack.map((s) => (
              <span
                key={s}
                className="font-mono text-[12.5px] px-3 py-1.5 rounded-full border"
                style={{ borderColor: T.border, color: T.muted }}
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </Card>
    </FadeIn>
  );
}

/* ---------- Final checklist ---------- */

function FinalChecklist() {
  const { T, meta } = useExport();
  return (
    <FadeIn delay={40}>
      <Label>Before export</Label>
      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2.5">
        {meta.checklist.map((item) => (
          <div key={item.id} className="flex items-center gap-2.5">
            {item.done ? (
              <CheckCircle2 size={16} strokeWidth={2} color="#34D399" className="shrink-0" />
            ) : (
              <Circle size={16} strokeWidth={2} color={T.faint} className="shrink-0" />
            )}
            <span className="text-[14.5px]" style={{ color: item.done ? T.text : T.faint }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </FadeIn>
  );
}

/* ---------- Export options ---------- */

const EXPORT_FORMATS = [
  {
    id: "md",
    label: "Markdown",
    icon: FileText,
    desc: "Drop straight into your repo's README or /docs.",
  },
  {
    id: "pdf",
    label: "PDF",
    icon: FileType,
    desc: "For sharing with teammates or stakeholders.",
  },
  {
    id: "json",
    label: "JSON",
    icon: FileJson,
    desc: "Structured blueprint data for your own tooling.",
  },
];

function ExportCard({ format }) {
  const { T, accent, blueprint, meta } = useExport();
  const addExport = useExportHistoryStore((s) => s.addExport);
  const lastEntry = useExportHistoryStore((s) =>
    s.history.find((e) => e.format === format.id && e.projectName === meta.name)
  );
  const toast = useToast();
  const { addRipple, rippleLayer } = useRipple();
  const Icon = format.icon;
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [progress, setProgress] = useState(0);

  // Simulated but honest progress: it never claims completion before the
  // real export blob exists — it eases toward ~92% while the async work
  // (jsPDF/JSZip generation) runs, then snaps to 100% only once the
  // actual blob is in hand.
  useEffect(() => {
    if (status !== "loading") return undefined;
    setProgress(8);
    const start = Date.now();
    const id = window.setInterval(() => {
      setProgress((p) => Math.max(p, Math.min(92, 8 + (Date.now() - start) / 16)));
    }, 90);
    return () => window.clearInterval(id);
  }, [status]);

  async function handleExport(e) {
    if (status === "loading") return;
    addRipple(e);
    setStatus("loading");
    try {
      const { blob, filename } = await exportBlueprint(format.id, blueprint, meta);
      setProgress(100);
      addExport({
        projectName: meta.name,
        filename,
        format: format.id,
        sizeBytes: blob.size,
      });
      setStatus("done");
      toast?.push({ message: `${format.label} exported — ${formatBytes(blob.size)}`, tone: "success" });
      window.setTimeout(() => {
        setStatus("idle");
        setProgress(0);
      }, 1800);
    } catch (err) {
      console.error(`Export (${format.id}) failed:`, err);
      setStatus("error");
      toast?.push({ message: `${format.label} export failed — try again.`, tone: "error" });
      window.setTimeout(() => {
        setStatus("idle");
        setProgress(0);
      }, 2200);
    }
  }

  return (
    <Card className="dm-export-card relative overflow-hidden flex flex-col" style={{ "--dm-accent": accent.color }}>
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-lg border flex items-center justify-center"
          style={{ borderColor: T.border, backgroundColor: T.panelAlt }}
        >
          <Icon size={17} strokeWidth={1.9} style={{ color: accent.color }} />
        </div>
        <span
          className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] px-2 py-1 rounded-full"
          style={{ color: accent.color, backgroundColor: `${accent.color}1A` }}
        >
          .{format.id}
        </span>
      </div>
      <h3 className="text-[16px] font-semibold" style={{ color: T.text }}>
        {format.label}
      </h3>
      <p className="text-[13.5px] mt-1.5 leading-relaxed flex-1" style={{ color: T.muted }}>
        {format.desc}
      </p>

      <div className="flex items-center justify-between mt-5 pt-4 border-t" style={{ borderColor: T.border }}>
        <span
          className="text-[11.5px] font-mono px-2 py-1 rounded-full border"
          style={{ borderColor: T.border, color: T.faint }}
        >
          {lastEntry ? formatBytes(lastEntry.sizeBytes) : "Not exported yet"}
        </span>
        <motion.button
          type="button"
          onClick={handleExport}
          disabled={status === "loading"}
          whileTap={{ scale: 0.95 }}
          className="dm-btn relative flex items-center gap-1.5 text-[13px] font-medium rounded-md px-3 py-1.5 transition-all duration-200 hover:-translate-y-[1px] hover:shadow-md hover:brightness-110 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none focus:outline-none focus-visible:ring-2"
          style={{
            backgroundColor:
              status === "done" ? "#34D399" : status === "error" ? "#F87171" : accent.color,
            color: "#0A0A0C",
            "--tw-ring-color": accent.color,
          }}
        >
          {rippleLayer}
          <AnimatePresence mode="wait" initial={false}>
            {status === "loading" ? (
              <motion.span
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-1.5"
              >
                <Loader2 size={13} className="animate-spin" strokeWidth={2.5} />
                Generating…
              </motion.span>
            ) : status === "done" ? (
              <motion.span
                key="done"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-1.5"
              >
                <motion.span
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ duration: 0.22, ease: "backOut" }}
                >
                  <Check size={13} strokeWidth={2.75} />
                </motion.span>
                Downloaded ✓
              </motion.span>
            ) : status === "error" ? (
              <motion.span
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-1.5"
              >
                <AlertTriangle size={13} strokeWidth={2.5} />
                Failed
              </motion.span>
            ) : (
              <motion.span
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-1.5"
              >
                <Download size={13} strokeWidth={2} />
                Export
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Export progress rail — honest reflection of `status`/`progress`,
          not a decorative loop; sits flush with the card's bottom edge. */}
      <span
        className="absolute left-0 right-0 bottom-0 h-[2px] origin-left"
        style={{
          backgroundColor: status === "error" ? "#F87171" : "#34D399",
          transform: `scaleX(${status === "idle" ? 0 : progress / 100})`,
          transition: "transform 160ms ease, background-color 200ms ease",
        }}
      />
    </Card>
  );
}

function ExportOptions() {
  return (
    <FadeIn delay={80}>
      <SectionHeading eyebrow="Export center" title="Export options" />
      <div className="grid sm:grid-cols-3 gap-4">
        {EXPORT_FORMATS.map((f) => (
          <ExportCard key={f.id} format={f} />
        ))}
      </div>
    </FadeIn>
  );
}

/* ---------- Sharing ---------- */

function ShareButton({ action }) {
  const { T, accent, blueprint, meta } = useExport();
  const addExport = useExportHistoryStore((s) => s.addExport);
  const Icon = action.icon;
  const [state, setState] = useState("idle"); // idle | busy | done | error

  const available = action.available;

  const toast = useToast();
  const { addRipple, rippleLayer } = useRipple();

  async function handleClick(e) {
    if (!available || state === "busy") return;
    addRipple(e);
    setState("busy");
    try {
      await action.run({ blueprint, meta, addExport });
      setState("done");
      toast?.push({ message: action.doneLabel, tone: "success" });
      window.setTimeout(() => setState("idle"), 1600);
    } catch (err) {
      console.error(`Share action (${action.id}) failed:`, err);
      setState("error");
      toast?.push({ message: `${action.label} failed — try again.`, tone: "error" });
      window.setTimeout(() => setState("idle"), 2200);
    }
  }

  const displayColor = !available
    ? T.faint
    : state === "done"
    ? accent.color
    : state === "error"
    ? "#F87171"
    : T.text;

  let label = action.label;
  if (!available) label = action.unavailableLabel ?? `${action.label} (unavailable)`;
  else if (state === "busy") label = "Working…";
  else if (state === "done") label = action.doneLabel;
  else if (state === "error") label = "Something went wrong";

  const button = (
    <button
      type="button"
      onClick={handleClick}
      disabled={!available || state === "busy"}
      title={!available ? action.unavailableReason : undefined}
      aria-disabled={!available}
      className="dm-btn relative w-full flex items-center gap-3 rounded-lg border px-4 py-3.5 text-left transition-all duration-200 hover:opacity-100 hover:-translate-y-[1px] hover:shadow-md active:translate-y-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:hover:shadow-none disabled:active:scale-100"
      style={{
        borderColor: state === "done" ? accent.color : T.border,
        backgroundColor: T.panel,
        opacity: available ? 1 : 0.55,
        "--tw-ring-color": accent.color,
      }}
    >
      {available && rippleLayer}
      {!available ? (
        <Lock size={16} strokeWidth={1.9} style={{ color: T.faint }} />
      ) : state === "busy" ? (
        <Loader2 size={16} className="animate-spin" strokeWidth={2.25} style={{ color: T.muted }} />
      ) : state === "done" ? (
        <motion.span initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.18, ease: "backOut" }}>
          <Check size={16} strokeWidth={2.25} style={{ color: accent.color }} />
        </motion.span>
      ) : state === "error" ? (
        <AlertTriangle size={16} strokeWidth={2} style={{ color: "#F87171" }} />
      ) : (
        <Icon size={16} strokeWidth={1.9} style={{ color: T.muted }} />
      )}
      <span className="flex flex-col">
        <span className="text-[14px] font-medium" style={{ color: displayColor }}>
          {label}
        </span>
        {!available && (
          <span className="text-[12px] mt-0.5" style={{ color: T.faint }}>
            {action.unavailableReason}
          </span>
        )}
      </span>
    </button>
  );

  return (
    <Tooltip disabled={available} label={action.unavailableReason}>
      {button}
    </Tooltip>
  );
}

function Sharing() {
  const shareActions = useMemo(
    () => [
      {
        id: "copy",
        label: "Copy blueprint",
        icon: Copy,
        doneLabel: "Copied to clipboard",
        available: true,
        async run({ blueprint, meta }) {
          const markdown = buildBlueprintMarkdown(blueprint, meta);
          if (!navigator.clipboard?.writeText) {
            throw new Error("Clipboard API not available in this browser.");
          }
          await navigator.clipboard.writeText(markdown);
        },
      },
      {
        id: "zip",
        label: "Download ZIP",
        icon: Archive,
        doneLabel: "ZIP downloaded",
        available: true,
        async run({ blueprint, meta, addExport }) {
          const { blob, filename } = await exportBlueprint("zip", blueprint, meta);
          addExport({
            projectName: meta.name,
            filename,
            format: "zip",
            sizeBytes: blob.size,
          });
        },
      },
      {
        id: "link",
        label: "Generate share link",
        icon: Link2,
        doneLabel: "Link generated",
        available: BACKEND_CAPABILITIES.shareLink,
        unavailableLabel: "Generate share link",
        unavailableReason: "Requires backend support — no share-link service yet.",
        async run() {
          throw new Error("Share links are not supported by the backend yet.");
        },
      },
      {
        id: "github",
        label: "Open in GitHub",
        icon: Github,
        doneLabel: "Opened",
        available: BACKEND_CAPABILITIES.github,
        unavailableLabel: "Open in GitHub",
        unavailableReason: "Requires a connected GitHub account — not wired up yet.",
        async run() {
          throw new Error("GitHub integration is not supported by the backend yet.");
        },
      },
    ],
    []
  );

  return (
    <FadeIn delay={120}>
      <SectionHeading eyebrow="Export center" title="Sharing" />
      <div className="grid sm:grid-cols-2 gap-3">
        {shareActions.map((a) => (
          <ShareButton key={a.id} action={a} />
        ))}
      </div>
    </FadeIn>
  );
}

/* ---------- Recent exports ---------- */

const FORMAT_ICONS = {
  pdf: FileType,
  md: FileText,
  json: FileJson,
  zip: Archive,
};

function RecentExports() {
  const { T, accent, blueprint, meta } = useExport();
  const toast = useToast();
  const history = useExportHistoryStore((s) => s.history);
  const addExport = useExportHistoryStore((s) => s.addExport);
  const projectExports = history.filter((e) => e.projectName === meta.name);
  const [quickExporting, setQuickExporting] = useState(false);

  async function handleQuickExport() {
    if (quickExporting) return;
    setQuickExporting(true);
    try {
      const { blob, filename } = await exportBlueprint("md", blueprint, meta);
      addExport({ projectName: meta.name, filename, format: "md", sizeBytes: blob.size });
      toast?.push({ message: `Markdown exported — ${formatBytes(blob.size)}`, tone: "success" });
    } catch (err) {
      console.error("Quick export (md) failed:", err);
      toast?.push({ message: "Markdown export failed — try again.", tone: "error" });
    } finally {
      setQuickExporting(false);
    }
  }

  return (
    <FadeIn delay={160}>
      <SectionHeading eyebrow="Export center" title="Recent exports" />
      {projectExports.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No exports yet"
          message="Generate one above and it'll show up here as a timeline of everything you've shipped."
          actionLabel="Export as Markdown"
          actionBusy={quickExporting}
          onAction={handleQuickExport}
        />
      ) : (
        <div className="relative">
          <div
            className="absolute left-[15px] top-2 bottom-2 w-px"
            style={{ backgroundColor: T.border }}
            aria-hidden="true"
          />
          <div className="flex flex-col">
            {projectExports.map((f) => {
              const Icon = FORMAT_ICONS[f.format] ?? FileText;
              return (
                <div
                  key={f.id}
                  className="dm-row-hover relative flex items-center gap-4 py-4 px-2 -mx-2 rounded-lg transition-colors duration-200"
                >
                  <span
                    className="relative z-10 w-8 h-8 rounded-full border flex items-center justify-center shrink-0"
                    style={{ borderColor: T.border, backgroundColor: T.panel }}
                  >
                    <Icon size={14} strokeWidth={1.9} style={{ color: accent.color }} />
                  </span>
                  <span className="font-mono text-[13.5px] flex-1 min-w-0 truncate" style={{ color: T.text }}>
                    {f.filename}
                  </span>
                  <span
                    className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] px-2 py-1 rounded-full shrink-0 hidden sm:inline-block"
                    style={{ color: accent.color, backgroundColor: `${accent.color}1A` }}
                  >
                    .{f.format}
                  </span>
                  <span className="text-[13px] hidden md:block shrink-0" style={{ color: T.faint }}>
                    {formatRelativeTime(f.createdAt)}
                  </span>
                  <span
                    className="text-[12px] font-mono px-2 py-1 rounded-full border shrink-0"
                    style={{ borderColor: T.border, color: T.faint }}
                  >
                    {formatBytes(f.sizeBytes)}
                  </span>
                  <span
                    className="flex items-center gap-1.5 text-[12px] font-mono px-2.5 py-1 rounded-full border shrink-0"
                    style={{ borderColor: T.border, color: "#34D399" }}
                  >
                    <span className="dm-status-dot w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#34D399" }} />
                    Ready
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </FadeIn>
  );
}

/* ---------- Tech lead message ---------- */

function TechLeadMessage() {
  const { T, accent } = useExport();
  return (
    <FadeIn delay={200}>
      <div className="rounded-lg px-5 py-5 border-l-2" style={{ borderColor: accent.color, backgroundColor: T.panelAlt }}>
        <Label>Tech lead notes</Label>
        <p className="text-[15px] leading-relaxed" style={{ color: T.text }}>
          Your blueprint is ready. Review it once before implementation, and
          commit frequently while building — small commits make it much
          easier to trace a bug back to the change that caused it.
        </p>
      </div>
    </FadeIn>
  );
}

/* ---------- Root ---------- */

export default function DevMentorExportCenter({ data, meta }) {
  const [theme, setTheme] = useState("dark");
  const [accent] = useState(ACCENTS.react);
  const T = THEMES[theme];

  return (
    <ExportContext.Provider value={{ T, accent, theme, setTheme, blueprint: data, meta }}>
      <div className="min-h-screen w-full" style={{ backgroundColor: T.bg }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
          * { font-family: 'Inter', sans-serif; }
          .font-mono { font-family: 'IBM Plex Mono', monospace; }

          .dm-hover-lift {
            transition: transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease;
          }
          .dm-hover-lift:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 24px rgba(0,0,0,0.28);
          }
          .dm-export-card:hover {
            border-color: var(--dm-accent);
            box-shadow: 0 12px 28px rgba(0,0,0,0.3);
          }
          .dm-status-dot {
            animation: dm-dot-pulse 2s ease-in-out infinite;
          }
          @keyframes dm-dot-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }

          /* Buttons: consistent lift + shadow + press language, 200ms. */
          .dm-btn {
            transition: transform 200ms ease, box-shadow 200ms ease, filter 200ms ease, opacity 200ms ease, background-color 200ms ease;
          }

          /* Row-level hover used by list/timeline items (recent exports). */
          .dm-row-hover {
            transition: background-color 180ms ease;
          }
          .dm-row-hover:hover {
            background-color: var(--devmentor-panel-alt, rgba(255,255,255,0.03));
          }

          /* Click-feedback ripple, contained via its own overflow so it
             never clips a parent button's focus ring. */
          .dm-ripple-layer {
            position: absolute;
            inset: 0;
            overflow: hidden;
            border-radius: inherit;
            pointer-events: none;
          }
          .dm-ripple {
            position: absolute;
            border-radius: 9999px;
            background: currentColor;
            opacity: 0.25;
            transform: scale(0);
            animation: dm-ripple-anim 560ms ease-out forwards;
          }
          @keyframes dm-ripple-anim {
            to { transform: scale(1); opacity: 0; }
          }

          /* Hover tooltips, 150ms fade, used on disabled share actions and
             the theme toggle. */
          .dm-tooltip {
            position: absolute;
            bottom: calc(100% + 7px);
            left: 50%;
            translate: -50% 0;
            white-space: nowrap;
            font-family: 'IBM Plex Mono', monospace;
            font-size: 11px;
            padding: 5px 9px;
            border-radius: 6px;
            border: 1px solid;
            pointer-events: none;
            z-index: 40;
            box-shadow: 0 6px 16px rgba(0,0,0,0.3);
          }

          /* Reusable shimmer for loading skeletons. */
          .dm-skeleton {
            position: relative;
            overflow: hidden;
            background-color: var(--devmentor-panel-alt, rgba(255,255,255,0.04));
          }
          .dm-skeleton::after {
            content: "";
            position: absolute;
            inset: 0;
            transform: translateX(-100%);
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent);
            animation: dm-skeleton-shimmer 1.5s ease-in-out infinite;
          }
          @keyframes dm-skeleton-shimmer {
            100% { transform: translateX(100%); }
          }

          @media (prefers-reduced-motion: reduce) {
            .dm-hover-lift:hover { transform: none; }
            .dm-ripple { animation: none; display: none; }
            .dm-skeleton::after { animation: none; }
          }
        `}</style>

        <ToastProvider>
        <TopNav />

        <main className="max-w-3xl mx-auto px-6 md:px-10 py-12 md:py-16 space-y-14">
          <div>
            <SectionHeading eyebrow="Export center" title="Ship your blueprint" />
            <ProjectSummary />
          </div>

          <FinalChecklist />

          <Divider />

          <ExportOptions />

          <Divider />

          <Sharing />

          <Divider />

          <RecentExports />

          <TechLeadMessage />
        </main>
        </ToastProvider>
      </div>
    </ExportContext.Provider>
  );
}
