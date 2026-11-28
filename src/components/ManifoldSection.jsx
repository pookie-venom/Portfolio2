import { Suspense, lazy, useState } from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const ManifoldScene = lazy(() => import("./ManifoldScene.jsx"));

function Slider({ label, symbol, min, max, step, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between font-mono text-[0.58rem] tracking-[0.12em] text-white/55">
        <span>{label} <b className="ml-1 text-cyan">{symbol}</b></span>
        <span className="text-cyan/75">{Number(value).toFixed(2)}</span>
      </span>
      <input aria-label={label + " " + symbol} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="h-1.5 w-full cursor-pointer appearance-none bg-white/10 accent-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan" />
    </label>
  );
}

export default function ManifoldSection() {
  const sectionRef = useRef(null);
  const shouldLoad = useInView(sectionRef, { once: true, margin: "180px" });
  const [frequency, setFrequency] = useState(2.4);
  const [amplitude, setAmplitude] = useState(0.16);
  const [phase, setPhase] = useState(0.7);
  const [mode, setMode] = useState("hybrid");
  const [resetKey, setResetKey] = useState(0);

  function reset() {
    setFrequency(2.4);
    setAmplitude(0.16);
    setPhase(0.7);
    setMode("hybrid");
    setResetKey((value) => value + 1);
  }

  function toggleMode() {
    setMode((value) => value === "hybrid" ? "wireframe" : value === "wireframe" ? "particles" : "hybrid");
  }

  return (
    <motion.section ref={sectionRef} className="mt-8 scroll-mt-20 border border-cyan/20 bg-[#080b11] p-4 sm:p-6 lg:mt-10 lg:p-8" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.5 }} aria-labelledby="manifold-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-2 font-mono text-[0.55rem] tracking-[0.2em] text-cyan/55">INTERACTIVE VISUALIZATION / 01</div>
          <h2 id="manifold-title" className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">MATHEMATICAL PLAYGROUND <span className="text-cyan">//</span> 3D MANIFOLD</h2>
        </div>
        <div className="font-mono text-[0.5rem] tracking-[0.12em] text-white/35">DRAG TO ORBIT <span className="text-cyan/55">·</span> SCROLL TO ZOOM</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div className="relative min-h-[320px] overflow-hidden border border-cyan/15 bg-[radial-gradient(ellipse_at_50%_50%,rgb(0_240_255_/_8%),transparent_65%)] sm:min-h-[430px]">
          {shouldLoad ? (
            <Suspense fallback={<div className="flex h-[320px] items-center justify-center font-mono text-[0.6rem] tracking-[0.16em] text-cyan/60 sm:h-[430px]">INITIALIZING MANIFOLD…</div>}>
              <ManifoldScene frequency={frequency} amplitude={amplitude} phase={phase} mode={mode} resetKey={resetKey} />
            </Suspense>
          ) : (
            <div className="flex h-[320px] items-center justify-center font-mono text-[0.6rem] tracking-[0.16em] text-cyan/50 sm:h-[430px]">MANIFOLD READY · ENTER VIEWPORT TO LOAD</div>
          )}
          <div className="pointer-events-none absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] break-all border border-cyan/20 bg-black/75 px-3 py-2 font-mono text-[0.43rem] leading-4 text-cyan/75 backdrop-blur sm:bottom-4 sm:left-4 sm:max-w-[90%] sm:text-[0.55rem] sm:leading-5">
            <div>ρ(u,t) = 0.42 + {amplitude.toFixed(2)} sin({frequency.toFixed(2)}u + {phase.toFixed(2)} + 0.22t)</div>
            <div>r(u,v,t) = [(1.05 + ρ cos(v)) cos(u), (1.05 + ρ cos(v)) sin(u), ρ sin(v)]</div>
          </div>
        </div>

        <aside className="flex flex-col gap-5 border border-white/10 bg-black/20 p-4 sm:p-5" aria-label="Manifold controls">
          <div className="font-mono text-[0.56rem] tracking-[0.16em] text-cyan/65">SURFACE PARAMETERS</div>
          <Slider label="FREQUENCY" symbol="ω" min={0.5} max={6} step={0.1} value={frequency} onChange={setFrequency} />
          <Slider label="AMPLITUDE" symbol="A" min={0} max={0.4} step={0.01} value={amplitude} onChange={setAmplitude} />
          <Slider label="PHASE / TWIST" symbol="φ" min={0} max={6.28} step={0.05} value={phase} onChange={setPhase} />

          <div className="border-t border-white/10 pt-4">
            <div className="mb-3 font-mono text-[0.5rem] tracking-[0.12em] text-white/35">LIVE COEFFICIENTS</div>
            <div className="space-y-1 font-mono text-[0.52rem] text-white/55">
              <div className="flex justify-between"><span>ω</span><span className="text-cyan">{frequency.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>A</span><span className="text-cyan">{amplitude.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>φ</span><span className="text-cyan">{phase.toFixed(2)}</span></div>
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-2">
            <button type="button" onClick={reset} className="min-h-10 border border-cyan/30 font-mono text-[0.52rem] tracking-[0.1em] text-cyan/80 hover:bg-cyan/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan">RESET VIEW</button>
            <button type="button" onClick={toggleMode} className="min-h-10 border border-magenta/25 font-mono text-[0.48rem] tracking-[0.08em] text-magenta/80 hover:bg-magenta/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-magenta">TOGGLE WIREFRAME / PARTICLES · {mode.toUpperCase()}</button>
          </div>
        </aside>
      </div>
    </motion.section>
  );
}
