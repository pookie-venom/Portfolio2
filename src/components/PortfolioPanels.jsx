import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const projects = {
  hexamind: {
    name: "HEXAMIND",
    kind: "MEDTECH / CLINICAL INTELLIGENCE",
    url: "https://hexamind-ai-neon.vercel.app",
    overview: "Clinical teams often work across fragmented records, repeated manual checks, and time-sensitive triage. Hexamind explores a clearer path from incoming clinical context to decision support.",
    architecture: ["DATA INGESTION", "PROCESSING / INFERENCE", "CLINICIAN INTERFACE"],
    decisions: [
      ["Latency", "Keep the path from submitted context to useful guidance short and make processing state visible."],
      ["Data reliability", "Treat validation and clear source context as part of the workflow, not as hidden backend details."],
      ["UI clarity", "Use focused hierarchy and readable states for a high-attention medical setting."],
    ],
    stack: ["React", "AI workflow", "Clinical UX", "Vercel"],
  },
  pyreach: {
    name: "PyReach",
    kind: "OPEN SOURCE / PYTHON TOOLING",
    url: "https://pyreach.onrender.com",
    overview: "PyReach is presented as developer-first Python tooling focused on making automation tasks easier to compose, understand, and run.",
    architecture: ["SMALL MODULES", "PREDICTABLE API", "AUTOMATION TASK"],
    decisions: [
      ["Modular design", "Keep features separable so a developer can adopt only the pieces needed."],
      ["API ergonomics", "Prefer direct, readable calls and actionable feedback over hidden behavior."],
      ["Contribution workflow", "Make changes small and reviewable, with examples that explain the intended usage."],
    ],
    stack: ["Python", "Automation", "Open source", "Community"],
  },
};

function PanelShell({ children, onClose, wide = false }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
      <motion.div className="fixed inset-0 z-[80] flex justify-end bg-black/75 backdrop-blur-sm" initial={{ opacity: 0, x: "8%" }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: "8%" }} transition={{ duration: 0.22 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
        <motion.section
          role="dialog"
          aria-modal="true"
          aria-labelledby="panel-title"
          className={"relative flex h-full w-full flex-col overflow-hidden border-l border-cyan/25 bg-[#080b11] shadow-[-30px_0_100px_rgba(0,240,255,0.08)] " + (wide ? "max-w-4xl" : "max-w-2xl")}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 260 }}
          onMouseDown={(event) => event.stopPropagation()}
        >
          {children}
        </motion.section>
      </motion.div>
  );
}

function PanelHeader({ eyebrow, title, url, onClose }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-8">
      <div>
        <div className="mb-2 font-mono text-[0.55rem] tracking-[0.16em] text-cyan/60">{eyebrow}</div>
        <h2 id="panel-title" className="font-display text-2xl font-semibold text-white sm:text-3xl">{title}</h2>
      </div>
      <div className="flex items-center gap-2">
        {url && <a href={url} target="_blank" rel="noopener noreferrer" className="border border-cyan/40 bg-cyan/[0.08] px-3 py-2 font-mono text-[0.52rem] tracking-[0.08em] text-cyan transition-colors hover:bg-cyan/[0.15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">LAUNCH LIVE APP ↗</a>}
        <button type="button" onClick={onClose} aria-label="Close details" className="flex h-9 w-9 items-center justify-center border border-white/15 font-mono text-white/60 hover:border-magenta/50 hover:text-magenta focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">×</button>
      </div>
    </header>
  );
}

function ProjectDetails({ project, onClose }) {
  const copyTimer = useRef(null);
  const [copied, setCopied] = useState(false);
  const data = projects[project];
  const example = "from pyreach import Runner\\n\\njob = Runner(\"daily-report\")\\nresult = job.run(input={\"source\": \"metrics.csv\"})\\nprint(result.status)";

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(example.replaceAll("\\n", "\n"));
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <PanelHeader eyebrow={data.kind} title={data.name} url={data.url} onClose={onClose} />
      <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
        <section>
          <h3 className="mb-2 font-mono text-xs tracking-[0.12em] text-cyan">01 / OVERVIEW &amp; MOTIVATION</h3>
          <p className="max-w-3xl text-sm leading-7 text-white/65">{data.overview}</p>
        </section>
        <section>
          <h3 className="mb-3 font-mono text-xs tracking-[0.12em] text-cyan">02 / SYSTEM ARCHITECTURE</h3>
          <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center">
            {data.architecture.map((step, index) => (
              <div key={step} className="contents">
                <div className="border border-cyan/20 bg-cyan/[0.045] px-3 py-4 text-center font-mono text-[0.58rem] tracking-[0.08em] text-cyan/85">{step}</div>
                {index < data.architecture.length - 1 && <span className="hidden text-center text-cyan/60 sm:block">→</span>}
              </div>
            ))}
          </div>
        </section>
        <section>
          <h3 className="mb-3 font-mono text-xs tracking-[0.12em] text-cyan">03 / ENGINEERING DECISIONS &amp; CHALLENGES</h3>
          <div className="space-y-2">
            {data.decisions.map(([title, text]) => <div key={title} className="border-l border-cyan/35 bg-white/[0.025] px-4 py-3"><h4 className="font-display text-sm font-semibold text-white">{title}</h4><p className="mt-1 text-sm leading-6 text-white/55">{text}</p></div>)}
          </div>
        </section>
        {project === "pyreach" && (
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-mono text-xs tracking-[0.12em] text-cyan">04 / USAGE EXAMPLE</h3>
              <button type="button" onClick={copyExample} className="font-mono text-[0.52rem] text-pupil/80 hover:text-pupil focus-visible:outline focus-visible:outline-2 focus-visible:outline-pupil">{copied ? "COPIED ✓" : "COPY CODE ↗"}</button>
            </div>
            <pre className="overflow-x-auto border border-white/10 bg-black/40 p-4 font-mono text-xs leading-6 text-cyan/80"><code><span className="text-magenta/80">from</span> pyreach <span className="text-magenta/80">import</span> Runner{"\n\n"}job = Runner(<span className="text-pupil">"daily-report"</span>){"\n"}result = job.run(input={"{"}<span className="text-pupil">"source"</span>: <span className="text-pupil">"metrics.csv"</span>{"}"}){"\n"}print(result.status)</code></pre>
            <p className="mt-2 font-mono text-[0.5rem] text-white/30">Illustrative usage shape; confirm names against the current repository API.</p>
          </section>
        )}
        <section>
          <h3 className="mb-3 font-mono text-xs tracking-[0.12em] text-cyan">{project === "pyreach" ? "05" : "04"} / TECH STACK &amp; LIVE LINK</h3>
          <div className="flex flex-wrap gap-2">{data.stack.map((tag) => <span key={tag} className="border border-white/10 px-3 py-2 font-mono text-[0.55rem] text-white/55">{tag}</span>)}</div>
          <a href={data.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex border border-cyan/45 bg-cyan/[0.08] px-4 py-3 font-mono text-xs tracking-[0.1em] text-cyan shadow-[0_0_24px_rgb(0_240_255_/_8%)] transition-colors hover:bg-cyan/[0.15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">OPEN LIVE PROJECT ↗</a>
        </section>
      </div>
      <div className="border-t border-white/10 px-5 py-3 font-mono text-[0.5rem] tracking-[0.12em] text-white/30 sm:px-8">PROJECT DEEP DIVE <span className="text-cyan/50">/</span> ESC TO CLOSE</div>
    </>
  );
}

function ResearchDetails({ onClose }) {
  const [showCorrection, setShowCorrection] = useState(true);
  return (
    <>
      <PanelHeader eyebrow="RESEARCH LAB / HUANG ET AL. / REPRODUCTION NOTES" title="Research Lab Breakdown" onClose={onClose} />
      <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
        <section className="border-l-2 border-cyan px-4 py-1">
          <h3 className="mb-2 font-mono text-xs tracking-[0.12em] text-cyan">EXECUTIVE SUMMARY</h3>
          <p className="mb-2 font-display text-base font-semibold text-white">“Large Language Models Cannot Self-Correct Reasoning Yet”</p>
          <p className="max-w-3xl text-sm leading-7 text-white/65">The paper argues that language models can fail to reliably improve their reasoning through intrinsic self-correction alone. When a model has no external oracle or verified signal, a critique pass may leave mistakes in place or turn a correct answer into an incorrect one.</p>
        </section>
        <section>
          <h3 className="mb-4 font-mono text-xs tracking-[0.12em] text-cyan">REPRODUCTION METHODOLOGY</h3>
          <ol className="grid gap-3 sm:grid-cols-2">
            {[
              ["01", "Prompt setup", "Keep the task prompt and evaluation conditions fixed."],
              ["02", "Initial response", "Generate and record the first answer and reasoning trace."],
              ["03", "Critique pass", "Ask the same model to inspect and revise its answer without revealing a ground-truth label."],
              ["04", "Benchmark evaluation", "Score both passes against reasoning benchmarks such as GSM8K."],
            ].map(([number, title, text]) => <li key={number} className="border border-white/10 bg-white/[0.025] p-4"><div className="font-mono text-[0.55rem] text-magenta">{number} / METHOD</div><h4 className="mt-2 font-display font-semibold text-white">{title}</h4><p className="mt-1 text-sm leading-6 text-white/50">{text}</p></li>)}
          </ol>
        </section>
        <section className="border border-cyan/15 bg-cyan/[0.025] p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-mono text-xs tracking-[0.12em] text-cyan">INTERACTIVE FINDINGS / GSM8K</h3>
              <p className="mt-2 text-xs text-white/45">Conceptual comparison: the bar lengths illustrate the reported direction, not measured values from this reproduction.</p>
            </div>
            <button type="button" aria-pressed={showCorrection} onClick={() => setShowCorrection((value) => !value)} className="border border-cyan/30 px-3 py-2 font-mono text-[0.5rem] tracking-[0.08em] text-cyan hover:bg-cyan/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">{showCorrection ? "HIDE" : "SHOW"} SELF-CRITIQUE</button>
          </div>
          <div className="mt-6 space-y-5" role="img" aria-label="Qualitative chart illustrating that intrinsic self-correction may reduce accuracy without external verification">
            <div>
              <div className="mb-2 flex justify-between font-mono text-[0.55rem] text-white/55"><span>INITIAL ACCURACY</span><span>BASELINE</span></div>
              <div className="h-4 bg-white/[0.06]"><motion.div className="h-full bg-cyan shadow-[0_0_18px_rgb(0_240_255_/_40%)]" initial={{ width: 0 }} animate={{ width: "82%" }} transition={{ duration: 0.7 }} /></div>
            </div>
            <AnimatePresence>
              {showCorrection && <motion.div initial={{ opacity: 0, scaleX: 0.8 }} animate={{ opacity: 1, scaleX: 1 }} exit={{ opacity: 0, scaleX: 0.8 }} style={{ transformOrigin: "left" }}>
                <div className="mb-2 flex justify-between font-mono text-[0.55rem] text-white/55"><span>AFTER INTRINSIC SELF-CORRECTION</span><span className="text-magenta/80">CAN DEGRADE</span></div>
                <div className="h-4 bg-white/[0.06]"><motion.div className="h-full bg-magenta shadow-[0_0_18px_rgb(255_0_85_/_35%)]" initial={{ width: 0 }} animate={{ width: "64%" }} transition={{ duration: 0.7, delay: 0.12 }} /></div>
              </motion.div>}
            </AnimatePresence>
            <div className="flex justify-between border-t border-white/10 pt-3 font-mono text-[0.48rem] text-white/30"><span>LOWER RELATIVE ACCURACY</span><span>HIGHER RELATIVE ACCURACY</span></div>
          </div>
        </section>
        <section>
          <h3 className="mb-3 font-mono text-xs tracking-[0.12em] text-cyan">KEY TAKEAWAYS</h3>
          <ul className="space-y-2 text-sm leading-6 text-white/60">
            <li><span className="mr-2 text-pupil">01</span>A confident critique prompt does not guarantee a useful verification signal.</li>
            <li><span className="mr-2 text-pupil">02</span>Preserve and measure the initial answer; revision can help or harm.</li>
            <li><span className="mr-2 text-pupil">03</span>For dependable reasoning, use external checks or tools where possible.</li>
          </ul>
        </section>
      </div>
      <div className="border-t border-white/10 px-5 py-3 font-mono text-[0.5rem] tracking-[0.12em] text-white/30 sm:px-8">LAB NOTE <span className="text-cyan/50">/</span> ESC TO CLOSE</div>
    </>
  );
}

export default function PortfolioPanels({ panel, onClose }) {
  return (
    <AnimatePresence>
      {panel && <PanelShell key={panel} onClose={onClose} wide={panel === "research"}>{panel === "research" ? <ResearchDetails onClose={onClose} /> : <ProjectDetails project={panel} onClose={onClose} />}</PanelShell>}
    </AnimatePresence>
  );
}
