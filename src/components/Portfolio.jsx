import { useState } from "react";
import { motion } from "framer-motion";
import CodeforcesWidget from "./CodeforcesWidget.jsx";
import ManifoldSection from "./ManifoldSection.jsx";
import PortfolioPanels from "./PortfolioPanels.jsx";

const platforms = [
  {
    name: "GitHub",
    href: "https://github.com",
    icon: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.75-1.31-3.75-1.31-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.68 1.95 3.51 1.43.1-.72.4-1.21.72-1.49-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.21 1.15-2.99-.12-.28-.5-1.42.11-2.95 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.53.23 2.67.12 2.95.71.78 1.14 1.77 1.14 2.99 0 4.29-2.61 5.23-5.1 5.51.41.36.77 1.02.77 2.06v3.04c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>,
  },
  {
    name: "Codeforces",
    href: "https://codeforces.com",
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 6.5h3v11H5zM10.5 4h3v13.5h-3zM16 8h3v9.5h-3z" fill="currentColor" /></svg>,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com",
    icon: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 3.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM3.7 8.5h3v11h-3v-11Zm5 0h2.9V10h.04c.4-.76 1.38-1.56 2.84-1.56 3.04 0 3.6 2 3.6 4.6v6.46h-3v-5.73c0-1.37-.02-3.13-1.91-3.13-1.91 0-2.2 1.49-2.2 3.03v5.83h-3v-11Z" /></svg>,
  },
];

function CornerBrackets() {
  const corners = [
    "left-3 top-3 border-l border-t",
    "right-3 top-3 border-r border-t",
    "bottom-3 left-3 border-b border-l",
    "bottom-3 right-3 border-b border-r",
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-20 opacity-45 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true">
      {corners.map((corner) => <span key={corner} className={`absolute h-3 w-3 border-cyan ${corner}`} />)}
    </div>
  );
}

function BentoCard({ children, className = "", accent = "cyan", delay = 0, onClick, ariaLabel }) {
  const glow = accent === "pupil"
    ? "rgba(0,255,148,0.22)"
    : accent === "magenta"
      ? "rgba(255,0,85,0.2)"
      : "rgba(0,240,255,0.2)";
  const borderColor = accent === "pupil"
    ? "border-pupil/75"
    : accent === "magenta"
      ? "border-magenta/75"
      : "border-cyan/75";

  return (
    <motion.article
      role={onClick ? "group" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? ariaLabel : undefined}
      aria-roledescription={onClick ? "interactive card" : undefined}
      aria-keyshortcuts={onClick ? "Enter Space" : undefined}
      style={{ cursor: onClick ? "pointer" : undefined }}
      onClick={onClick}
      onKeyDown={onClick ? (event) => {
        if (event.target instanceof Element && event.target.closest("a, button, input, textarea, select")) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      } : undefined}
      className={`group relative isolate overflow-hidden border border-white/10 bg-slate p-5 sm:p-6 ${className}`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.48, delay, ease: "easeOut" }}
      whileHover={{ y: -4, transition: { duration: 0.18, delay: 0 } }}
    >
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_100%_0%,rgb(0_240_255_/_7%),transparent_48%)] opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
      <div
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ boxShadow: `0 0 34px ${glow}, inset 0 0 22px ${glow}` }}
        aria-hidden="true"
      />
      <div className={`pointer-events-none absolute inset-0 z-20 border opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${borderColor}`} aria-hidden="true" />
      <CornerBrackets />
      {children}
    </motion.article>
  );
}

function SocialLink({ platform }) {
  return (
    <a
      href={platform.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${platform.name} placeholder profile link`}
      title={platform.name}
      className="flex h-12 w-12 items-center justify-center border border-white/10 bg-white/[0.025] text-white/65 transition-[transform,opacity] duration-200 hover:scale-105 hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
    >
      <span className="h-5 w-5">{platform.icon}</span>
    </a>
  );
}

export default function Portfolio({ onReplayIntro }) {
  const [activePanel, setActivePanel] = useState(null);

  return (
    <main className="overflow-hidden">
      <section className="portfolio-hero relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-5 py-20 text-center sm:px-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgb(0_240_255_/_7%),transparent_55%)]" />
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center">
          <div className="mb-8 inline-flex max-w-full items-center gap-2 border border-pupil/25 bg-pupil/[0.055] px-3 py-2 font-mono text-[0.52rem] tracking-[0.13em] text-pupil sm:px-4 sm:text-[0.65rem]">
            <span className="animate-pulse text-pupil" aria-hidden="true">●</span>
            <span>FIRST YEAR B.TECH • NEWTON SCHOOL OF TECHNOLOGY, SONIPAT</span>
          </div>

          <div className="mb-5 font-mono text-[0.58rem] tracking-[0.26em] text-cyan/55 sm:text-xs">
            BUILDER PROFILE <span className="mx-2 text-white/20">/</span> NST // 01
          </div>

          <h1 className="hero-name relative text-5xl font-bold leading-[0.94] tracking-[-0.075em] text-white sm:text-7xl md:text-8xl lg:text-[7.5rem]" aria-label="Pulkit Goel">
            <span className="relative z-10">Pulkit Goel</span>
            <span className="chromatic-layer chromatic-cyan" aria-hidden="true">Pulkit Goel</span>
            <span className="chromatic-layer chromatic-magenta" aria-hidden="true">Pulkit Goel</span>
          </h1>

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/60 sm:text-lg">
            Competitive Programmer <span className="text-cyan/65">•</span> AI Reasoning Researcher <span className="text-cyan/65">•</span> MedTech &amp; Open-Source Builder
          </p>

          <div className="mt-9 flex flex-col items-center gap-5 sm:flex-row">
            <a
              href="#accomplishments"
              className="group inline-flex min-h-12 items-center gap-3 border border-cyan/55 bg-cyan/[0.08] px-5 font-mono text-[0.65rem] tracking-[0.1em] text-cyan shadow-[0_0_26px_rgb(0_240_255_/_8%)] transition-[transform,opacity] hover:scale-[1.02] hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
            >
              View Accomplishments
              <span className="transition-transform group-hover:translate-y-0.5" aria-hidden="true">↓</span>
            </a>

            <div className="flex items-center gap-2" role="group" aria-label="Social profile placeholders">
              {platforms.map((platform) => <SocialLink key={platform.name} platform={platform} />)}
            </div>
          </div>
        </div>

        <div className="absolute bottom-7 right-6 hidden font-mono text-[0.52rem] tracking-[0.18em] text-white/25 lg:block">
          SCROLL TO EXPLORE <span className="text-cyan/55">↓</span>
        </div>
      </section>

      <section id="accomplishments" className="mx-auto w-full max-w-7xl scroll-mt-20 px-5 pb-20 pt-10 sm:px-8 lg:px-12 lg:pb-28">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
          <div>
            <div className="mb-2 font-mono text-[0.58rem] tracking-[0.2em] text-cyan/55 sm:text-xs">SELECTED WORK <span className="text-white/20">/</span> 01—05</div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Accomplishments <span className="text-cyan">&amp;</span> Projects</h2>
          </div>
          <div className="font-mono text-[0.55rem] tracking-[0.15em] text-white/30">05 ENTRIES <span className="text-cyan/50">·</span> FIRST YEAR</div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
          <BentoCard className="min-h-[320px] sm:col-span-2 lg:col-span-4 lg:min-h-[350px]" delay={0.02} onClick={() => setActivePanel("research")} ariaLabel="Open AI research reproduction analysis">
            <div className="relative z-10 flex h-full flex-col justify-between gap-8 lg:flex-row lg:gap-5">
              <div className="flex max-w-2xl flex-col">
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <span className="border border-cyan/30 bg-cyan/[0.07] px-2 py-1 font-mono text-[0.5rem] tracking-[0.14em] text-cyan sm:text-[0.58rem]">AI RESEARCH</span>
                  <span className="font-mono text-[0.5rem] tracking-[0.12em] text-white/30">REPRODUCIBILITY / 01</span>
                </div>
                <h3 className="max-w-2xl font-display text-2xl font-semibold leading-tight text-white sm:text-3xl">
                  AI Research <span className="text-cyan">Reproduction</span>
                </h3>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-[0.95rem]">
                  Reproduced <span className="text-white/85">“Large Language Models Cannot Self-Correct Reasoning Yet”</span>, evaluating intrinsic LLM self-correction limits on reasoning benchmarks without external oracle feedback.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[0.5rem] tracking-[0.08em] text-white/40 sm:text-[0.58rem]">
                  <span className="border border-white/10 px-2 py-1.5">REASONING BENCHMARKS</span>
                  <span className="border border-white/10 px-2 py-1.5">INTRINSIC SELF-CORRECTION</span>
                </div>
              </div>

              <div className="flex min-w-[190px] flex-col justify-end border-l border-white/10 pl-5 lg:max-w-[220px]">
                <div className="mb-4 font-mono text-[0.52rem] tracking-[0.13em] text-white/35">EVALUATION PIPELINE</div>
                <div className="space-y-2 font-mono text-[0.56rem] tracking-[0.05em]">
                  <div className="flex items-center justify-between border border-cyan/20 bg-cyan/[0.045] px-2 py-2 text-cyan/75"><span>REASON</span><span>01</span></div>
                  <div className="mx-auto h-3 w-px bg-cyan/35" />
                  <div className="flex items-center justify-between border border-cyan/20 bg-cyan/[0.045] px-2 py-2 text-cyan/75"><span>SELF-CHECK</span><span>02</span></div>
                  <div className="mx-auto h-3 w-px bg-magenta/45" />
                  <div className="flex items-center justify-between border border-magenta/25 bg-magenta/[0.045] px-2 py-2 text-magenta/80"><span>EXTERNAL ORACLE</span><span>OFF</span></div>
                </div>
              </div>
            </div>
          </BentoCard>

          <BentoCard accent="pupil" className="min-h-[360px] sm:col-span-1 lg:col-span-2" delay={0.08}>
            <CodeforcesWidget />
          </BentoCard>

          <BentoCard accent="magenta" className="min-h-[240px] sm:col-span-1 lg:col-span-2" delay={0.14}>
            <div className="relative z-10 flex h-full flex-col justify-between">
              <div className="flex items-center justify-between font-mono text-[0.55rem] tracking-[0.15em] text-magenta/65">
                <span>ACM-ICPC</span><span>PRELIMS</span>
              </div>
              <div>
                <div className="font-mono text-[0.55rem] tracking-[0.13em] text-white/35">FIRST YEAR RESULT</div>
                <div className="my-1 font-mono text-5xl font-semibold tracking-tight text-white sm:text-6xl">#3041</div>
                <h3 className="font-display text-base font-medium text-magenta">ICPC Prelims</h3>
              </div>
              <div className="flex items-center gap-2 border-t border-magenta/15 pt-3 font-mono text-[0.5rem] tracking-[0.12em] text-white/40">
                <span className="h-1.5 w-1.5 bg-magenta shadow-[0_0_8px_var(--color-magenta)]" />
                RANK 3041 <span className="text-white/20">/</span> FIRST YEAR
              </div>
            </div>
          </BentoCard>

          <BentoCard className="min-h-[275px] sm:col-span-1 lg:col-span-2" delay={0.2} onClick={() => setActivePanel("hexamind")} ariaLabel="Open HEXAMIND project deep dive">
            <div className="relative z-10 flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="border border-cyan/25 px-2 py-1 font-mono text-[0.5rem] tracking-[0.14em] text-cyan/70">MEDTECH / AI</span>
                <svg className="h-8 w-8 text-cyan/65" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <path d="M16 4v24M4 16h24M9 9l14 14M23 9 9 23" stroke="currentColor" strokeWidth="1" />
                  <circle cx="16" cy="16" r="5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white">HEXAMIND</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">Healthcare/MedTech project built to streamline clinical intelligence and diagnostic workflows.</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <span className="font-mono text-[0.52rem] tracking-[0.1em] text-cyan/55">CLINICAL INTELLIGENCE</span>
                <a href="https://hexamind-ai-neon.vercel.app" target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="font-mono text-[0.52rem] tracking-[0.08em] text-cyan hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">LIVE DEMO ↗</a>
              </div>
            </div>
          </BentoCard>

          <BentoCard className="min-h-[275px] sm:col-span-2 lg:col-span-2" delay={0.26} onClick={() => setActivePanel("pyreach")} ariaLabel="Open PyReach project deep dive">
            <div className="relative z-10 flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 border border-pupil/25 bg-pupil/[0.05] px-2 py-1 font-mono text-[0.5rem] tracking-[0.13em] text-pupil/80">
                  <span className="text-xs">⑂</span> OPEN SOURCE
                </span>
                <span className="font-mono text-[0.55rem] tracking-[0.12em] text-white/30">PYTHON</span>
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white">PyReach</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/55">Contributions and development work for the open-source PyReach project.</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex w-fit items-center gap-2 border border-white/10 bg-black/25 px-2.5 py-2 font-mono text-[0.58rem] text-cyan/75">
                  <span className="text-pupil">$</span> repo::PyReach
                </div>
                <a href="https://pyreach.onrender.com" target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="font-mono text-[0.52rem] tracking-[0.08em] text-cyan hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">LIVE DEMO ↗</a>
              </div>
            </div>
          </BentoCard>
        </div>

        <motion.section
          className="relative mt-5 overflow-hidden border border-cyan/20 bg-cyan/[0.035] p-5 sm:mt-6 sm:p-7"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          aria-labelledby="education-title"
        >
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_90%_50%,rgb(0_240_255_/_9%),transparent_65%)]" />
          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-cyan/30 bg-cyan/[0.08] font-mono text-lg text-cyan">N</div>
              <div>
                <div className="mb-1 font-mono text-[0.52rem] tracking-[0.17em] text-cyan/60">EDUCATION / CURRENT</div>
                <h2 id="education-title" className="font-display text-lg font-semibold text-white sm:text-xl">Newton School of Technology, Sonipat</h2>
                <p className="mt-1 text-sm text-white/50">First Year Undergraduate <span className="mx-1 text-cyan/55">·</span> B.Tech</p>
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-white/10 pt-4 font-mono text-[0.55rem] tracking-[0.13em] text-white/40 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <span className="h-2 w-2 rounded-full bg-pupil shadow-[0_0_10px_var(--color-pupil)]" />
              CURRENTLY ENROLLED
            </div>
          </div>
        </motion.section>

        <ManifoldSection />
      </section>

      <footer className="border-t border-white/[0.08] bg-black/20 px-5 py-5 sm:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-mono text-[0.52rem] tracking-[0.13em] text-white/35">
            <span className="h-1.5 w-1.5 rounded-full bg-pupil shadow-[0_0_7px_var(--color-pupil)]" />
            SYSTEM STATUS: ONLINE <span className="mx-1 text-white/15">/</span> BUILT BY PULKIT GOEL
          </div>
          <button
            className="group inline-flex items-center gap-2 font-mono text-[0.58rem] tracking-[0.14em] text-cyan/70 transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
            onClick={onReplayIntro}
            type="button"
          >
            <span className="transition-transform duration-300 group-hover:-rotate-45" aria-hidden="true">↻</span>
            Replay Intro
          </button>
        </div>
      </footer>
      <PortfolioPanels panel={activePanel} onClose={() => setActivePanel(null)} />
    </main>
  );
}
