import React, { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Github, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useGenerateBlueprint } from "./hooks/useBlueprint";
import { INK, PANEL, BORDER, ACCENT } from "./config/theme";

/**
 * DevMentor — Landing Page
 * "Think Less. Build Better."
 *
 * A real product page, not a concept piece. Three depth layers only
 * (background, grid, content), each moving 2-6px max on mouse move.
 * One accent color, used only for the button, focus rings, the selected
 * stack chip, and links. No illustration, no gradients beyond one soft
 * radial wash, no shine, no glow.
 */

const STACKS = [
  { id: "react", label: "React" },
  { id: "python", label: "Python" },
  { id: "docker", label: "Docker" },
  { id: "firebase", label: "Firebase" },
  { id: "prisma", label: "Prisma" },
];

const NOISE_SVG =
  "data:image/svg+xml;base64," +
  (typeof window !== "undefined"
    ? window.btoa(
        `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
      )
    : "");

/* ---------- Motion utilities ---------- */

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e) => setReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

function useDepth(disabled) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 16, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 70, damping: 16, mass: 0.6 });

  useEffect(() => {
    if (disabled) return;
    function onMove(e) {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    }
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [disabled, mx, my]);

  return { sx, sy };
}

function DepthLayer({ sx, sy, range = 0, invert = false, className, style, children }) {
  const dir = invert ? -1 : 1;
  const x = useTransform(sx, [-0.5, 0.5], [-range * dir, range * dir]);
  const y = useTransform(sy, [-0.5, 0.5], [-range * dir, range * dir]);
  return (
    <motion.div aria-hidden="true" className={className} style={{ x, y, ...style }}>
      {children}
    </motion.div>
  );
}

function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: delay / 1000, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Navbar ---------- */

function Navbar() {
  return (
    <Reveal delay={0}>
      <header className="flex items-center justify-between px-6 md:px-10 py-6 max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md border border-white/15 bg-white/[0.03] flex items-center justify-center">
            <span className="font-mono text-[13px] text-slate-200">{">"}</span>
          </div>
          <span
            className="text-[17px] tracking-tight text-slate-100"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600 }}
          >
            DevMentor
          </span>
        </div>

        <nav className="flex items-center gap-6">
          <button
            type="button"
            aria-label="View source on GitHub"
            className="w-9 h-9 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C]"
            style={{ "--tw-ring-color": ACCENT }}
          >
            <Github size={17} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => {
              const ideaInput = document.getElementById("project-idea");
              ideaInput?.scrollIntoView({ behavior: "smooth", block: "center" });
              ideaInput?.focus();
            }}
            className="text-[14px] font-medium hover:opacity-80 transition-opacity duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C] rounded-sm px-1 py-1"
            style={{ color: ACCENT, "--tw-ring-color": ACCENT }}
          >
            Launch app
          </button>
        </nav>
      </header>
    </Reveal>
  );
}

/* ---------- Hero ---------- */

function StackChip({ stack, active, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(stack.id)}
      aria-pressed={active}
      className="font-mono text-[12.5px] px-3 py-1.5 rounded-full border transition-colors duration-200 focus:outline-none focus-visible:ring-2"
      style={{
        borderColor: active ? ACCENT : BORDER,
        color: active ? ACCENT : "rgba(148,163,184,0.85)",
        backgroundColor: active ? `${ACCENT}14` : "transparent",
        "--tw-ring-color": ACCENT,
      }}
    >
      {stack.label}
    </button>
  );
}

function Hero({ sx, sy }) {
  const [selected, setSelected] = useState("react");
  const [idea, setIdea] = useState("");
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();
  const { mutate: generateBlueprint, isPending } = useGenerateBlueprint();
  const status = isPending ? "loading" : "idle";
  const canGenerate = idea.trim().length > 0 && !isPending;

  function handleGenerate() {
    if (!canGenerate) return;

    const stackLabel = STACKS.find((s) => s.id === selected)?.label ?? selected;

    // NOTE: the Landing UI only collects the idea + a single tech-focus
    // chip. `experience` and `projectType` aren't collected here yet, so
    // sensible defaults are sent — swap these for real form inputs if/when
    // the UI adds them, no other integration code needs to change.
    generateBlueprint({
      idea: idea.trim(),
      experience: "Intermediate",
      preferredStack: stackLabel,
      projectType: "Web app",
    });

    navigate("/generating");
  }

  return (
    <section className="px-6 md:px-10 max-w-2xl mx-auto w-full text-center pt-16 md:pt-24 pb-20 md:pb-28">
      <DepthLayer sx={sx} sy={sy} range={10}>
        <Reveal delay={40}>
          <h1
            className="text-[56px] leading-[1.02] sm:text-[76px] sm:leading-[1.0] md:text-[104px] md:leading-[0.98] text-slate-50 tracking-[-0.03em]"
            style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600 }}
          >
            Plan before
            <br />
            you build.
          </h1>
        </Reveal>

        <Reveal delay={100}>
          <p className="mt-7 text-[19px] md:text-[21px] leading-relaxed text-slate-400 max-w-[560px] mx-auto">
            Turn any project idea into a production-ready development blueprint
            with architecture, APIs, database design, security checks, and a
            guided build path.
          </p>
        </Reveal>
      </DepthLayer>

      <Reveal delay={160}>
        <div className="mt-10 text-left relative">
          <DepthLayer sx={sx} sy={sy} range={4} invert>
          <label htmlFor="project-idea" className="sr-only">
            Describe your project idea
          </label>
          <div
            className="rounded-xl border transition-colors duration-200"
            style={{
              borderColor: focused ? ACCENT : BORDER,
              backgroundColor: PANEL,
              boxShadow: focused ? `0 0 0 3px ${ACCENT}22` : "none",
            }}
          >
            <textarea
              id="project-idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              rows={3}
              placeholder="Describe what you're building — e.g. a real-time chat app with end-to-end encryption for small teams"
              className="w-full bg-transparent resize-none px-5 pt-5 pb-2 text-[15.5px] leading-relaxed text-slate-100 placeholder:text-slate-600 font-mono focus:outline-none"
            />

            {!idea && !focused && (
              <span
                aria-hidden="true"
                className="absolute left-5 top-5 w-[7px] h-[17px] bg-slate-600 rounded-[1px]"
                style={{ animation: "devmentor-caret-blink 1.1s step-end infinite" }}
              />
            )}

            <div
              role="group"
              aria-label="Tech focus"
              className="flex flex-wrap items-center gap-2 px-5 pb-4 pt-2 border-t"
              style={{ borderColor: BORDER }}
            >
              <span className="font-mono text-[12px] text-slate-500 mr-1">Tech focus</span>
              {STACKS.map((s) => (
                <StackChip key={s.id} stack={s} active={selected === s.id} onSelect={setSelected} />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={!canGenerate}
            aria-disabled={!canGenerate}
            aria-busy={status === "loading"}
            className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-[15px] font-semibold transition-all duration-200 hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C] disabled:cursor-not-allowed disabled:opacity-40"
            style={{
              backgroundColor: ACCENT,
              color: "#0A0A0C",
              "--tw-ring-color": ACCENT,
              boxShadow: canGenerate ? "0 4px 14px -6px rgba(0,0,0,0.4)" : "none",
            }}
          >
            {status === "loading" ? (
              <>
                <Loader2 size={16} className="animate-spin" strokeWidth={2.25} />
                Generating…
              </>
            ) : (
              <>
                Generate blueprint
                <ArrowRight size={16} strokeWidth={2} />
              </>
            )}
          </button>
          </DepthLayer>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- How It Works ---------- */

const STEPS = [
  { n: "01", title: "Idea", body: "Describe what you're building, in plain language — no spec required." },
  { n: "02", title: "Blueprint", body: "DevMentor structures it into architecture, database plan, and build order." },
  { n: "03", title: "Build", body: "Follow the path and ship each piece without second-guessing." },
];

function HowItWorks() {
  return (
    <section className="px-6 md:px-10 max-w-3xl mx-auto w-full py-16 md:py-20 border-t" style={{ borderColor: BORDER }}>
      <Reveal delay={0}>
        <p className="font-mono text-[12px] tracking-[0.14em] uppercase text-slate-500 text-center mb-12">
          How it works
        </p>
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8">
        {STEPS.map((step, i) => (
          <Reveal key={step.n} delay={60 + i * 60}>
            <div className="text-center sm:text-left">
              <span className="font-mono text-[13px]" style={{ color: ACCENT }}>
                {step.n}
              </span>
              <h3
                className="mt-2.5 text-[22px] text-slate-100"
                style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600 }}
              >
                {step.title}
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-slate-400 max-w-[260px] mx-auto sm:mx-0">
                {step.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */

function Footer() {
  return (
    <footer className="px-6 md:px-10 max-w-3xl mx-auto w-full py-7 border-t" style={{ borderColor: BORDER }}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[12px] text-slate-500">
        <span>Day 28 of 30 — 30 Day SIH Solution Series</span>
        <span>Built by HVUnfiltered</span>
      </div>
    </footer>
  );
}

/* ---------- Root ---------- */

export default function DevMentorLanding() {
  const reducedMotion = usePrefersReducedMotion();
  const { sx, sy } = useDepth(reducedMotion);
  const noiseUrl = useMemo(() => NOISE_SVG, []);

  return (
    <div className="min-h-screen w-full relative overflow-hidden" style={{ backgroundColor: INK }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

        * { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }

        @keyframes devmentor-caret-blink {
          0%, 45% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
      `}</style>

      {/* Layer 1 — background: one soft radial gradient, widest drift */}
      <DepthLayer
        sx={sx} sy={sy} range={16}
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(ellipse 60% 45% at 50% -5%, ${ACCENT}14, transparent 60%)`,
        }}
      />

      {/* Layer 2 — subtle grid, opposite direction from the glow */}
      <DepthLayer
        sx={sx} sy={sy} range={9} invert
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 60% 55% at 50% 15%, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 60% 55% at 50% 15%, black 30%, transparent 75%)",
        }}
      />

      {/* Subtle noise, static — texture, not an object that should move */}
      {noiseUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.02]"
          style={{ backgroundImage: `url("${noiseUrl}")`, backgroundSize: "160px 160px", mixBlendMode: "overlay" }}
        />
      )}

      {/* Layer 3 — content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 flex flex-col justify-center">
          <Hero sx={sx} sy={sy} />
          <HowItWorks />
        </main>
        <Footer />
      </div>
    </div>
  );
}
