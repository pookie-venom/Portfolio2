import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const INTRO_DURATION = 22_000;
const MATH_END = 7_000;
const CODE_END = 15_000;
const TYPE_INTERVAL = 48;

const CODE_SOURCE = `#include <bits/stdc++.h>
using namespace std;

constexpr long double PI = acosl(-1.0L);
constexpr long double EARTH_RADIUS_KM = 6371.0L;

long double radians(long double degrees) {
    return degrees * PI / 180.0L;
}

long double haversine(long double lat1, long double lon1,
                      long double lat2, long double lon2) {
    const long double dLat = radians(lat2 - lat1);
    const long double dLon = radians(lon2 - lon1);
    const long double a = powl(sinl(dLat / 2), 2)
        + cosl(radians(lat1)) * cosl(radians(lat2))
        * powl(sinl(dLon / 2), 2);
    return 2 * EARTH_RADIUS_KM * asinl(sqrtl(clamp(a, 0.0L, 1.0L)));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<pair<long double, long double>> points(n);
    for (auto& [lat, lon] : points) cin >> lat >> lon;

    long double routeLength = 0;
    for (int i = 1; i < n; ++i) {
        routeLength += haversine(points[i - 1].first,
                                 points[i - 1].second,
                                 points[i].first,
                                 points[i].second);
    }
    cout << fixed << setprecision(6) << routeLength << '\\n';
}`;

let codeWordIndex = 0;
const CODE_TOKENS = (CODE_SOURCE.match(/\/\/[^\n]*|"(?:\\.|[^"\\])*"|\s+|[A-Za-z_]\w*|\d+(?:\.\d+)?|./g) ?? []).map((value) => {
  const isWhitespace = /^\s+$/.test(value);
  const isWord = /^(?:[A-Za-z_]\w*|\d+(?:\.\d+)?|"(?:\\.|[^"\\])*"|\/\/)/.test(value);
  const wordIndex = codeWordIndex;
  if (isWord) codeWordIndex += 1;
  return { value, isWhitespace, wordIndex };
});
const CODE_WORD_COUNT = codeWordIndex;

const CPP_KEYWORDS = new Set([
  "include", "using", "namespace", "constexpr", "long", "double", "int",
  "return", "const", "auto", "for", "cin", "cout", "ios", "sync_with_stdio",
  "tie", "vector", "pair", "fixed", "setprecision",
]);

function tokenClass(value) {
  if (value.startsWith("//")) return "text-white/35 italic";
  if (value.startsWith('"')) return "text-pupil";
  if (/^\d/.test(value)) return "text-amber-200";
  if (CPP_KEYWORDS.has(value)) return "text-cyan";
  if (["PI", "EARTH_RADIUS_KM"].includes(value)) return "text-fuchsia-300";
  if (["radians", "haversine", "sinl", "cosl", "powl", "asinl", "sqrtl", "clamp"].includes(value)) {
    return "text-sky-300";
  }
  return "text-slate-200";
}

function IntroSequence({ onComplete }) {
  const [elapsed, setElapsed] = useState(0);
  const completed = useRef(false);
  const timerIds = useRef({ intervalId: null, timeoutId: null });
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearTimers = useCallback(() => {
    if (timerIds.current.intervalId !== null) {
      window.clearInterval(timerIds.current.intervalId);
    }
    if (timerIds.current.timeoutId !== null) {
      window.clearTimeout(timerIds.current.timeoutId);
    }
    timerIds.current = { intervalId: null, timeoutId: null };
  }, []);

  const complete = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    clearTimers();
    onCompleteRef.current?.();
  }, [clearTimers]);

  useEffect(() => {
    const startedAt = performance.now();
    const intervalId = window.setInterval(() => {
      setElapsed(Math.min(performance.now() - startedAt, INTRO_DURATION));
    }, 40);
    const timeoutId = window.setTimeout(() => {
      timerIds.current.timeoutId = null;
      setElapsed(INTRO_DURATION);
      complete();
    }, INTRO_DURATION);
    timerIds.current = { intervalId, timeoutId };

    return clearTimers;
  }, [clearTimers, complete]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") complete();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [complete]);

  const progress = Math.min((elapsed / INTRO_DURATION) * 100, 100);
  const stage = elapsed < MATH_END ? 0 : elapsed < CODE_END ? 1 : 2;

  return (
    <div className="relative z-[51] isolate min-h-screen overflow-hidden bg-void text-white">
      <div
        className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-white/10"
        role="progressbar"
        aria-label="Intro progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.floor(progress)}
      >
        <motion.div
          className="h-full origin-left bg-cyan shadow-[0_0_12px_var(--color-cyan)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: INTRO_DURATION / 1000, ease: "linear" }}
        />
      </div>

      <div className="fixed left-5 top-4 z-[60] hidden font-mono text-[0.6rem] tracking-[0.18em] text-white/45 sm:block">
        INTRO SEQUENCE <span className="text-cyan/75">/ 00:{String(Math.floor(elapsed / 1000)).padStart(2, "0")}</span>
      </div>

      <AnimatePresence mode="sync" initial={false}>
        {stage === 0 && <MathStage key="math" elapsed={elapsed} />}
        {stage === 1 && <CodeStage key="code" elapsed={elapsed - MATH_END} />}
        {stage === 2 && <ResearchStage key="research" />}
      </AnimatePresence>

      <button
        className="fixed bottom-5 right-5 z-[60] border border-cyan/40 bg-void/80 px-4 py-3 font-mono text-[0.62rem] tracking-[0.1em] text-cyan shadow-[0_0_22px_rgb(0_240_255_/_8%)] backdrop-blur transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan sm:bottom-7 sm:right-8"
        onClick={complete}
        type="button"
      >
        SKIP INTRO [ESC] <span className="ml-1 text-pupil">&gt;&gt;</span>
      </button>
    </div>
  );
}

function MathStage({ elapsed }) {
  const steps = [
    {
      at: 0,
      label: "01 / ORIGINAL INTEGRAL",
      expression: <><i>I</i> = ∫<sub>0</sub><sup>π/2</sup> ln(sin <i>x</i>) d<i>x</i></>,
    },
    {
      at: 650,
      label: "02 / KING'S PROPERTY · x → π/2 − x",
      expression: <><i>I</i> = ∫<sub>0</sub><sup>π/2</sup> ln(cos <i>x</i>) d<i>x</i></>,
    },
    {
      at: 2_000,
      label: "03 / SUM BOTH INTEGRALS",
      expression: <>2<i>I</i> = ∫<sub>0</sub><sup>π/2</sup> ln(sin(2<i>x</i>) / 2) d<i>x</i></>,
    },
    {
      at: 3_550,
      label: "04 / SUBSTITUTE · u = 2x",
      expression: <>2<i>I</i> = <i>I</i> − (π/2)ln(2)</>,
    },
  ];
  const finalVisible = elapsed >= 5_100;

  return (
    <motion.section
      data-stage="math"
      className="intro-blueprint absolute inset-0 flex min-h-screen flex-col overflow-x-hidden overflow-y-auto px-5 pb-24 pt-20 sm:px-10 sm:pt-24 lg:px-16"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <header className="mx-auto w-full max-w-6xl">
        <div className="mb-3 flex items-center gap-3 font-mono text-[0.58rem] tracking-[0.2em] text-cyan/65 sm:text-xs">
          <span className="h-px w-8 bg-cyan/70" />
          SYSTEM 01 <span className="text-white/25">/</span> INTEGRATION ENGINE
        </div>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
          Hard Integration
          <span className="block text-cyan">Problem Solver</span>
        </h1>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center py-10">
        <div className="mb-5 flex items-center justify-between border-b border-cyan/20 pb-3 font-mono text-[0.55rem] tracking-[0.16em] text-white/35 sm:text-[0.65rem]">
          <span>DERIVATION.LOG</span>
          <span className="text-pupil/70">PROOF IN PROGRESS</span>
        </div>
        <div className="space-y-3 sm:space-y-4">
          <AnimatePresence initial={false}>
            {steps.filter((step) => elapsed >= step.at).map((step) => (
              <motion.div
                key={step.label}
                className="grid min-w-0 gap-1 border-l border-cyan/20 py-1 pl-4 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] sm:items-center sm:gap-5 sm:pl-5"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.32 }}
              >
                <div className="font-mono text-[0.53rem] tracking-[0.12em] text-cyan/55 sm:text-[0.62rem]">
                  {step.label}
                </div>
                <div className="math-expression min-w-0 max-w-full break-words text-base font-medium tracking-wide text-cyan [overflow-wrap:anywhere] sm:text-xl lg:text-3xl">
                  {step.expression}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {finalVisible && (
              <motion.div
                className="mt-5 flex flex-wrap items-center gap-4 border border-cyan/60 bg-cyan/[0.06] px-4 py-4 shadow-[0_0_34px_rgb(0_240_255_/_12%),inset_0_0_24px_rgb(0_240_255_/_4%)] sm:mt-7 sm:px-6 sm:py-5"
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.42, ease: "easeOut" }}
              >
                <span className="font-mono text-[0.58rem] tracking-[0.17em] text-pupil sm:text-xs">Q.E.D.</span>
                <span className="math-expression min-w-0 max-w-full break-words text-2xl font-semibold text-cyan [overflow-wrap:anywhere] sm:text-3xl lg:text-4xl">
                  <i>I</i> = −(π/2)ln(2)
                </span>
                <span className="ml-auto font-mono text-[0.55rem] tracking-[0.12em] text-white/35">PROOF VERIFIED</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 font-mono text-[0.48rem] tracking-[0.12em] text-white/30 sm:text-[0.55rem] sm:tracking-[0.15em]">
        <span className="max-w-[80%] break-words">SYMMETRY → SUBSTITUTION → RESULT</span>
        <span>01 / 03</span>
      </div>
    </motion.section>
  );
}

function CodeStage({ elapsed }) {
  const visibleWords = Math.floor(elapsed / TYPE_INTERVAL);
  const wordCount = CODE_WORD_COUNT;
  const visibleTokens = CODE_TOKENS.filter((token) => token.isWhitespace
    ? token.wordIndex <= visibleWords
    : token.wordIndex < visibleWords);
  const isAccepted = elapsed >= 7_000;

  return (
    <motion.section
      data-stage="code"
      className="absolute inset-0 flex min-h-screen flex-col overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_50%_45%,rgb(0_240_255_/_8%),transparent_58%)] px-4 pb-24 pt-20 sm:px-8 sm:pt-24 lg:px-14"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.38 }}
    >
      <header className="mx-auto mb-5 flex w-full max-w-6xl flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-2 font-mono text-[0.58rem] tracking-[0.2em] text-cyan/60 sm:text-xs">SYSTEM 02 / COMPETITIVE PROGRAMMING</div>
          <h1 className="font-display text-2xl font-semibold sm:text-4xl">Geolocation</h1>
        </div>
        <div className="font-mono text-[0.6rem] tracking-[0.12em] text-white/45 sm:text-xs">WORD-BY-WORD · C++20</div>
      </header>

      <div className="mx-auto flex min-h-0 min-w-0 w-full max-w-6xl flex-1 flex-col overflow-hidden border border-white/10 bg-[#0a0d12]/95 shadow-[0_24px_90px_rgb(0_0_0_/_40%),0_0_35px_rgb(0_240_255_/_5%)]">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.025] px-4">
          <div className="flex items-center gap-3">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="h-2 w-2 rounded-full bg-[#ff5f57]" />
              <i className="h-2 w-2 rounded-full bg-[#febc2e]" />
              <i className="h-2 w-2 rounded-full bg-[#28c840]" />
            </span>
            <span className="font-mono text-[0.58rem] text-white/70 sm:text-xs">geolocation_cf.cpp <span className="text-white/35">— C++20</span></span>
          </div>
          <span className="font-mono text-[0.55rem] tracking-[0.1em] text-pupil/70">● LIVE</span>
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-auto px-3 py-3 sm:px-5 sm:py-4">
          <pre className="min-w-0 max-w-full whitespace-pre-wrap break-words font-mono text-[0.57rem] leading-[1.55] [overflow-wrap:anywhere] sm:text-[0.68rem] lg:text-xs"><code aria-label="C++ Haversine route-distance solution">{visibleTokens.map((token, index) => (
            <span key={index} className={tokenClass(token.value)}>{token.value}</span>
          ))}<motion.span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1em] w-[0.42em] translate-y-[0.15em] bg-cyan align-baseline shadow-[0_0_10px_var(--color-cyan)]"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "steps(2,end)" }}
          /></code></pre>
        </div>

        <div className="flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-white/10 px-3 py-1 font-mono text-[0.48rem] tracking-[0.06em] text-white/35 sm:px-4 sm:text-[0.6rem] sm:tracking-[0.08em]">
          <span>UTF-8 <span className="mx-1 text-white/15">·</span> C++20</span>
          <span>{Math.min(visibleWords, wordCount)} / {wordCount} TOKENS</span>
        </div>
        <AnimatePresence>
          {isAccepted && (
            <motion.div
              className="flex min-h-11 shrink-0 flex-wrap items-center gap-x-2 gap-y-1 border-t border-pupil/30 bg-pupil/[0.09] px-3 py-2 font-mono text-[0.54rem] font-semibold tracking-[0.04em] text-pupil shadow-[0_0_25px_rgb(0_255_148_/_13%)] sm:px-5 sm:text-[0.68rem]"
              initial={{ opacity: 0, y: 8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.34 }}
            >
              <span className="text-sm">✓</span>
              VERDICT: ACCEPTED <span className="text-pupil/40">|</span> TIME: 15ms <span className="text-pupil/40">|</span> +64 RATING -&gt; PUPIL (1200+)
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mx-auto mt-3 flex w-full max-w-6xl flex-wrap justify-between gap-2 font-mono text-[0.48rem] tracking-[0.1em] text-white/30 sm:text-[0.55rem] sm:tracking-[0.15em]">
        <span className="max-w-[80%] break-words">HAVERSINE DISTANCE · COORDINATE GEOMETRY</span>
        <span>02 / 03</span>
      </div>
    </motion.section>
  );
}

function PaperCard({ title, meta, className = "", delay = 0, accent = false, angle = 0, offsetY = 0 }) {
  return (
    <motion.article
      className={`relative flex min-w-0 min-h-[118px] flex-col justify-between overflow-hidden border p-3 shadow-xl backdrop-blur-sm sm:min-h-[138px] sm:p-4 ${accent ? "border-cyan/35 bg-[#101722]/95" : "border-white/10 bg-[#0d1017]/90"} ${className}`}
      initial={{ opacity: 0, y: offsetY + 30, rotateY: angle ? angle * -2 : accent ? 0 : 14, rotateZ: angle || (accent ? 0 : -3) }}
      animate={{ opacity: 1, y: offsetY, rotateY: angle * -2, rotateZ: angle }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ transformStyle: "preserve-3d", transformOrigin: "center center" }}
    >
      <div className="absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-cyan/50 to-transparent" />
      <div>
        <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[0.48rem] tracking-[0.13em] text-cyan/55 sm:text-[0.56rem]">
          <span>{accent ? "FEATURED PAPER" : "arXiv PAPER"}</span>
          <span>↗</span>
        </div>
        <h2 className={`break-words font-display font-medium leading-snug text-white [overflow-wrap:anywhere] ${accent ? "text-base sm:text-xl" : "text-xs sm:text-sm"}`}>
          {title}
        </h2>
      </div>
      <div className="mt-2 font-mono text-[0.5rem] tracking-[0.07em] text-white/40 sm:text-[0.58rem]">{meta}</div>
    </motion.article>
  );
}

function ResearchStage() {
  return (
    <motion.section
      data-stage="research"
      className="absolute inset-0 flex min-h-screen flex-col overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_50%_48%,rgb(0_240_255_/_9%),transparent_58%)] px-4 pb-24 pt-20 sm:px-8 sm:pt-24 lg:px-14"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <header className="mx-auto mb-5 flex w-full max-w-6xl items-end justify-between gap-4">
        <div>
          <div className="mb-2 font-mono text-[0.58rem] tracking-[0.2em] text-cyan/60 sm:text-xs">SYSTEM 03 / RESEARCH ARCHIVE</div>
          <h1 className="font-display text-2xl font-semibold sm:text-4xl">AI Research Papers</h1>
        </div>
        <div className="hidden font-mono text-[0.6rem] tracking-[0.14em] text-white/35 sm:block">SELECTED PAPERS · 2024—2025</div>
      </header>

      <div className="paper-deck relative mx-auto grid w-full min-w-0 max-w-6xl flex-1 grid-cols-2 content-center items-center gap-3 overflow-x-clip md:grid-cols-[0.9fr_1.35fr_0.9fr] md:gap-5">
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-40 h-px bg-cyan shadow-[0_0_10px_2px_rgb(0_240_255_/_85%)]"
          initial={{ y: "2vh", opacity: 0 }}
          animate={{ y: ["2vh", "92vh"], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
        />

        <PaperCard
          title="Attention Is All You Need"
          meta="Vaswani et al. · NeurIPS 2017"
          className="row-start-2 md:col-start-1 md:row-start-1"
          angle={-7}
          delay={0.1}
        />

        <motion.article
          className="relative col-span-2 row-start-1 z-20 mx-auto flex min-w-0 w-full max-w-[460px] flex-col border border-cyan/50 bg-[#0c131c]/95 p-4 shadow-[0_0_55px_rgb(0_240_255_/_12%),0_30px_100px_rgb(0_0_0_/_55%)] backdrop-blur-md sm:p-6 md:col-span-1 md:col-start-2 md:row-start-1"
          initial={{ opacity: 0, y: 28, scale: 0.92, rotateY: -14 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
          transition={{ duration: 0.8, delay: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="mb-3 flex items-center justify-between gap-3 font-mono text-[0.5rem] tracking-[0.13em] sm:mb-4 sm:text-[0.58rem]">
            <span className="text-cyan/70">FEATURED PAPER · HIGHLIGHTED</span>
            <motion.span
              className="shrink-0 border border-pupil/50 bg-pupil/10 px-2 py-1 text-pupil"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9, duration: 0.3 }}
            >
              [REPRODUCED]
            </motion.span>
          </div>
          <h2 className="break-words font-display text-lg font-semibold leading-tight text-white [overflow-wrap:anywhere] sm:text-2xl">
            Large Language Models Cannot Self-Correct Reasoning Yet
          </h2>
          <div className="mt-2 font-mono text-[0.55rem] tracking-[0.1em] text-white/45 sm:text-[0.65rem]">Huang et al.</div>

          <div className="mt-4 border-t border-white/10 pt-3 sm:mt-5 sm:pt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-1 font-mono text-[0.46rem] tracking-[0.08em] text-white/45 sm:text-[0.56rem] sm:tracking-[0.12em]">
              <span>REASONING ACCURACY</span>
              <span className="text-cyan/70">SELF-CORRECTION EFFECT</span>
            </div>
            <div className="space-y-2">
              <AccuracyBar label="INITIAL" width="82%" delay={1.0} />
              <AccuracyBar label="AFTER REVISION" width="56%" delay={1.25} />
            </div>
          </div>
        </motion.article>

        <div className="col-span-2 row-start-3 grid grid-cols-2 gap-3 md:col-span-1 md:col-start-3 md:row-start-1 md:grid-cols-1 md:gap-4">
          <PaperCard
            title="Chain-of-Thought Prompting Elicits Reasoning in LLMs"
            meta="Wei et al. · NeurIPS 2022"
            className="min-h-[118px]"
            angle={6}
            offsetY={-30}
            delay={0.3}
          />
          <PaperCard
            title="DeepSeek-R1: Incentivizing Reasoning via RL"
            meta="DeepSeek-AI · 2025"
            className="min-h-[118px]"
            angle={-5}
            offsetY={30}
            delay={0.45}
          />
        </div>
      </div>

      <div className="mx-auto mt-3 flex w-full max-w-6xl flex-wrap justify-between gap-2 font-mono text-[0.48rem] tracking-[0.1em] text-white/30 sm:text-[0.55rem] sm:tracking-[0.15em]">
        <span className="max-w-[80%] break-words">KNOWLEDGE BASE · REPRODUCIBILITY MATTERS</span>
        <span>03 / 03</span>
      </div>
    </motion.section>
  );
}

function AccuracyBar({ label, width, delay }) {
  return (
    <div className="grid grid-cols-[92px_1fr] items-center gap-2">
      <span className="font-mono text-[0.46rem] tracking-[0.08em] text-white/40 sm:text-[0.52rem]">{label}</span>
      <div className="h-1.5 overflow-hidden bg-white/[0.07]">
        <motion.div
          className="h-full origin-left bg-gradient-to-r from-cyan to-pupil shadow-[0_0_10px_rgb(0_240_255_/_35%)]"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: Number.parseFloat(width) / 100, opacity: 1 }}
          transition={{ duration: 0.8, delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default IntroSequence;
