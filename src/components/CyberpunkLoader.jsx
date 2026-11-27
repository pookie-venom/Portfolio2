import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const TOTAL_DURATION_MS = 2_500;
const PROGRESS_DURATION_MS = 2_300;
const SEGMENT_COUNT = 48;

const BOOT_LOGS = [
  { at: 0, text: "> INITIALIZING NEURAL_CORE... OK" },
  { at: 390, text: "> MOUNTING NST_SONIPAT_NODE [YEAR_1]... OK" },
  { at: 790, text: "> SYNCING CODEFORCES_API [PUPIL: 1200+]... OK" },
  { at: 1_190, text: "> LOADING HEXAMIND & PYREACH MODULES... READY" },
];

function polarPoint(radius, angle) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: 100 + radius * Math.cos(radians),
    y: 100 + radius * Math.sin(radians),
  };
}

function CyberpunkLoader({ onLoaded }) {
  const [elapsed, setElapsed] = useState(0);
  const [glitching, setGlitching] = useState(false);
  const timerIds = useRef({ progressId: null, glitchId: null, loadedId: null });
  const onLoadedRef = useRef(onLoaded);
  onLoadedRef.current = onLoaded;

  const clearTimers = useCallback(() => {
    if (timerIds.current.progressId !== null) window.clearInterval(timerIds.current.progressId);
    if (timerIds.current.glitchId !== null) window.clearTimeout(timerIds.current.glitchId);
    if (timerIds.current.loadedId !== null) window.clearTimeout(timerIds.current.loadedId);
    timerIds.current = { progressId: null, glitchId: null, loadedId: null };
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    onLoadedRef.current?.();
  }, [clearTimers]);

  useEffect(() => {
    const startedAt = performance.now();
    const progressId = window.setInterval(() => {
      setElapsed(Math.min(performance.now() - startedAt, PROGRESS_DURATION_MS));
    }, 32);
    const glitchId = window.setTimeout(() => {
      timerIds.current.glitchId = null;
      if (timerIds.current.progressId !== null) window.clearInterval(timerIds.current.progressId);
      timerIds.current.progressId = null;
      setElapsed(PROGRESS_DURATION_MS);
      setGlitching(true);
    }, PROGRESS_DURATION_MS);
    const loadedId = window.setTimeout(() => {
      timerIds.current.loadedId = null;
      setElapsed(PROGRESS_DURATION_MS);
      finish();
    }, TOTAL_DURATION_MS);
    timerIds.current = { progressId, glitchId, loadedId };

    return clearTimers;
  }, [clearTimers, finish]);

  const progress = Math.min((elapsed / PROGRESS_DURATION_MS) * 100, 100);
  const activeSegments = Math.floor((progress / 100) * SEGMENT_COUNT);
  const activeLogs = BOOT_LOGS.filter((log) => elapsed >= log.at);
  const hexValue = Math.round((progress / 100) * 255)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
  const activeHexCells = Math.floor((progress / 100) * 24);

  return (
    <main className="relative z-[51] grid min-h-screen place-items-center overflow-hidden bg-void px-5 py-12 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,rgb(0_240_255_/_9%),transparent_52%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent_49.9%,rgb(0_240_255_/_3%)_50%,transparent_50.1%)]" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        <div className="mb-5 flex items-center gap-3 font-mono text-[0.58rem] tracking-[0.24em] text-cyan/60 sm:text-xs">
          <span className="h-px w-7 bg-cyan/55" />
          NEURAL BOOT SEQUENCE
          <span className="h-px w-7 bg-cyan/55" />
        </div>

        <div className="relative mb-5 h-48 w-48 sm:h-56 sm:w-56">
          <div className="absolute inset-4 rounded-full bg-cyan/[0.04] blur-2xl" />
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="88" fill="none" stroke="rgb(255 255 255 / 7%)" strokeWidth="1" />
            <circle cx="100" cy="100" r="68" fill="none" stroke="rgb(0 240 255 / 15%)" strokeWidth="1" strokeDasharray="2 5" />
            {Array.from({ length: SEGMENT_COUNT }, (_, index) => {
              const start = polarPoint(76, (index / SEGMENT_COUNT) * 360);
              const end = polarPoint(88, (index / SEGMENT_COUNT) * 360);
              const isActive = index < activeSegments;

              return (
                <motion.line
                  key={index}
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="var(--color-cyan)"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  initial={false}
                  animate={{ opacity: isActive ? 1 : 0.55 }}
                  transition={{ duration: 0.12 }}
                />
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="font-mono text-[0.5rem] tracking-[0.25em] text-cyan/55">SYSTEM READY</div>
            <div className="my-1 flex items-start font-mono leading-none text-white">
              <motion.span
                key={Math.floor(progress)}
                initial={{ opacity: 0.5, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-medium tabular-nums sm:text-6xl"
              >
                {Math.floor(progress)}
              </motion.span>
              <span className="mt-1 text-lg text-cyan">%</span>
            </div>
            <div className="font-mono text-[0.5rem] tracking-[0.18em] text-white/35">CORE LINK</div>
          </div>
        </div>

        <div className="mb-7 w-full max-w-xl">
          <div className="mb-2 flex items-center justify-between font-mono text-[0.55rem] tracking-[0.16em] text-white/45 sm:text-[0.62rem]">
            <span>HEX TRANSFER</span>
            <span className="text-cyan">0x{hexValue} <span className="text-white/35">/</span> {Math.floor(progress)}%</span>
          </div>
          <div
            className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-[3px]"
            role="progressbar"
            aria-label="Hex-code loading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.floor(progress)}
          >
            {Array.from({ length: 24 }, (_, index) => (
              <div
                key={index}
                className="relative h-3 overflow-hidden bg-cyan/[0.1] sm:h-4"
                style={{ clipPath: "polygon(16% 0, 100% 0, 84% 100%, 0 100%)" }}
              >
                <motion.span
                  className="absolute inset-0 origin-left bg-cyan shadow-[0_0_10px_rgb(0_240_255_/_40%)]"
                  initial={false}
                  animate={{ scaleX: index < activeHexCells ? 1 : 0, opacity: index < activeHexCells ? 1 : 0 }}
                  transition={{ duration: 0.12 }}
                />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[0.48rem] tracking-[0.1em] text-white/25">
            <span>00%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="w-full max-w-xl border border-cyan/15 bg-[#080b10]/90 px-3 py-3 shadow-[0_0_32px_rgb(0_240_255_/_4%)] sm:px-4">
          <div className="mb-2 flex items-center justify-between border-b border-white/[0.07] pb-2 font-mono text-[0.5rem] tracking-[0.17em] text-white/35">
            <span>BOOT.LOG</span>
            <span className="text-pupil/70">LIVE <span className="animate-pulse">●</span></span>
          </div>
          <div className="h-[78px] overflow-hidden font-mono text-[0.55rem] leading-6 sm:text-[0.65rem]">
            <motion.div
              animate={{ y: Math.max(0, activeLogs.length - 3) * -24 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
            >
              <AnimatePresence initial={false}>
                {activeLogs.map((log) => (
                  <motion.div
                    key={log.text}
                    className="h-6 whitespace-nowrap text-pupil/85"
                    initial={{ opacity: 0, x: 12, y: 5 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, x: -12, y: -8 }}
                    transition={{ duration: 0.2 }}
                  >
                    {log.text}
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {glitching && (
          <>
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 origin-center bg-cyan/20 mix-blend-screen"
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: [0, 0.9, 0.15], scaleY: [0, 1, 1] }}
              transition={{ duration: 0.18, ease: "linear" }}
            />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/3 z-40 h-16 bg-magenta/20 mix-blend-screen"
              initial={{ opacity: 0, x: "-8%" }}
              animate={{ opacity: [0, 0.8, 0], x: ["-8%", "2%", "-3%"] }}
              transition={{ duration: 0.16, ease: "linear" }}
            />
          </>
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute bottom-5 right-5 font-mono text-[0.5rem] tracking-[0.15em] text-white/25">
        BUILD 0x01 <span className="mx-1 text-cyan/35">/</span> CONNECTED
      </div>
    </main>
  );
}

export default CyberpunkLoader;
