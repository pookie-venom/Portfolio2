import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const HANDLE = "puki_venom";
const CACHE_KEY = "portfolio:codeforces:puki_venom:v1";
const CACHE_TTL = 15 * 60 * 1000;
const API_CALL_GAP = 2100;
let pendingFetch = null;

const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

function readCache(allowExpired = false) {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && cached.stats && (allowExpired || Date.now() - cached.savedAt < CACHE_TTL)) {
      return cached;
    }
  } catch {
    // Ignore malformed or unavailable local storage and fetch a fresh response.
  }
  return null;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);
  let payload;
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    if (!response.ok) throw new Error("Codeforces API returned " + response.status);
    payload = await response.json();
  } finally {
    window.clearTimeout(timeout);
  }
  if (payload.status !== "OK") throw new Error("Codeforces API did not return OK");
  return payload.result;
}

function normalizeStats(submissions, user) {
  const solved = new Map();
  submissions.forEach((submission) => {
    if (submission.verdict !== "OK" || !submission.problem) return;
    const problem = submission.problem;
    const key = String(problem.contestId) + "-" + String(problem.index);
    if (!solved.has(key)) solved.set(key, problem);
  });
  const buckets = { "800–1000": 0, "1100–1300": 0, "1400+": 0, Other: 0 };
  solved.forEach((problem) => {
    const rating = Number(problem.rating);
    if (!Number.isFinite(rating) || rating < 800 || (rating > 1000 && rating < 1100) || (rating > 1300 && rating < 1400)) {
      buckets.Other += 1;
    } else if (rating <= 1000) {
      buckets["800–1000"] += 1;
    } else if (rating <= 1300) {
      buckets["1100–1300"] += 1;
    } else {
      buckets["1400+"] += 1;
    }
  });
  return {
    solved: solved.size,
    buckets,
    rating: Number.isFinite(user.rating) ? user.rating : null,
    maxRating: Number.isFinite(user.maxRating) ? user.maxRating : null,
    rank: user.rank || "unrated",
    maxRank: user.maxRank || "unrated",
  };
}

async function fetchStats() {
  const root = "https://codeforces.com/api/";
  const submissions = [];
  let from = 1;
  let batch;
  do {
    const url = root + "user.status?handle=" + encodeURIComponent(HANDLE) + "&from=" + from + "&count=10000";
    batch = await fetchJson(url);
    submissions.push(...batch);
    from += batch.length;
    if (batch.length === 10000) await wait(API_CALL_GAP);
  } while (batch.length === 10000);

  await wait(API_CALL_GAP);
  const profiles = await fetchJson(root + "user.info?handles=" + encodeURIComponent(HANDLE));
  if (!profiles[0]) throw new Error("Codeforces profile was not found");
  const stats = normalizeStats(submissions, profiles[0]);
  const cache = { stats: stats, savedAt: Date.now() };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage can be disabled or full; the live response still remains usable.
  }
  return { stats: stats, source: "live" };
}

function getStats() {
  if (!pendingFetch) {
    pendingFetch = fetchStats().finally(() => { pendingFetch = null; });
  }
  return pendingFetch;
}

function CountUp({ value }) {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness: 85, damping: 22, mass: 0.8 });
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString());
  useEffect(() => {
    motionValue.set(value || 0);
  }, [motionValue, value]);
  return <motion.span>{display}</motion.span>;
}

export default function CodeforcesWidget() {
  const mountedRef = useRef(false);
  const [stats, setStats] = useState(null);
  const [source, setSource] = useState("loading");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async (refresh = false) => {
    if (!refresh) {
      const cached = readCache();
      if (cached) {
        setStats(cached.stats);
        setSource("cache");
        return;
      }
    }
    setLoading(true);
    setMessage("");
    try {
      const result = await getStats();
      if (mountedRef.current) {
        setStats(result.stats);
        setSource(result.source);
      }
    } catch {
      const stale = readCache(true);
      if (!mountedRef.current) return;
      if (stale) {
        setStats(stale.stats);
        setSource("stale");
        setMessage("Showing the last saved snapshot; live API is unavailable.");
      } else {
        setStats(null);
        setSource("fallback");
        setMessage("Live stats are temporarily unavailable.");
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    mountedRef.current = true;
    const cached = readCache();
    if (cached) {
      setStats(cached.stats);
      setSource("cache");
      return () => { mounted = false; mountedRef.current = false; };
    }
    const run = async () => {
      setLoading(true);
      try {
        const result = await getStats();
        if (mounted) {
          setStats(result.stats);
          setSource("live");
        }
      } catch {
        const stale = readCache(true);
        if (mounted && stale) {
          setStats(stale.stats);
          setSource("stale");
          setMessage("Showing the last saved snapshot; live API is unavailable.");
        } else if (mounted) {
          setSource("fallback");
          setMessage("Live stats are temporarily unavailable.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    run();
    return () => { mounted = false; mountedRef.current = false; };
  }, []);

  const buckets = useMemo(() => stats ? Object.entries(stats.buckets) : [], [stats]);
  const isFallback = source === "fallback";

  return (
    <div className="relative z-10 flex h-full flex-col justify-between gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="font-mono text-[0.55rem] tracking-[0.16em] text-pupil/65">COMPETITIVE PROGRAMMING</div>
        <span className={"inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.52rem] tracking-[0.12em] " + (source === "live" ? "text-pupil" : "text-white/45")}>
          <span className={"h-1.5 w-1.5 rounded-full bg-pupil " + (source === "live" ? "animate-pulse shadow-[0_0_8px_var(--color-pupil)]" : "opacity-60")} />
          {source === "live" ? "LIVE" : source === "cache" ? "CACHED" : source === "stale" ? "STALE" : source === "loading" ? "SYNCING" : "OFFLINE"}
        </span>
      </div>

      <div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-semibold text-white">Codeforces</h3>
            <div className="mt-1 font-mono text-[0.58rem] text-white/40">@{HANDLE}</div>
          </div>
          <a href={"https://codeforces.com/profile/" + HANDLE} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="font-mono text-[0.5rem] tracking-[0.08em] text-pupil/75 underline decoration-pupil/25 underline-offset-4 hover:text-pupil focus-visible:outline focus-visible:outline-2 focus-visible:outline-pupil">PROFILE ↗</a>
        </div>
        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-mono text-4xl font-semibold tracking-tight text-pupil sm:text-5xl">
            {stats ? <CountUp value={stats.solved} /> : <span aria-label="Unavailable">—</span>}
          </span>
          <span className="font-mono text-[0.52rem] leading-tight text-pupil/60">TOTAL PROBLEMS<br />SOLVED</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[0.53rem] text-white/45">
          <span>RATING <b className="text-pupil">{stats ? (stats.rating || "UNRATED") : isFallback ? "1200+" : "—"}</b></span>
          {stats && stats.maxRating && <span>MAX <b className="text-white/75">{stats.maxRating}</b></span>}
          {stats && stats.rank && stats.rank !== "unrated" && <span>RANK <b className="text-pupil/75">{stats.rank}</b></span>}
          {isFallback && <span className="text-pupil/75">PUPIL</span>}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between font-mono text-[0.48rem] tracking-[0.09em] text-white/35">
          <span>PROBLEM DIFFICULTY</span>
          {source === "loading" && <span>SYNCING API</span>}
        </div>
        <div className="flex h-1.5 overflow-hidden bg-white/[0.07]" aria-label="Solved problems by difficulty">
          {buckets.map(([label, count], index) => (
            <span key={label} title={label + ": " + count} className={index === 3 ? "bg-white/25" : "bg-pupil"} style={{ width: (stats && stats.solved ? (count / stats.solved) * 100 : 0) + "%", opacity: 1 - index * 0.14 }} />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[0.46rem] text-white/40">
          {buckets.map(([label, count]) => <span key={label} className="flex justify-between gap-1"><span>{label}</span><span className="text-white/65">{count}</span></span>)}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-pupil/15 pt-3">
        <span className="min-h-3 font-mono text-[0.45rem] leading-relaxed text-white/35" aria-live="polite">{message}</span>
        <button type="button" onClick={() => load(true)} disabled={loading} className="shrink-0 font-mono text-[0.5rem] tracking-[0.08em] text-pupil/70 transition-opacity hover:opacity-100 disabled:cursor-wait disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-pupil">
          {loading ? "REFRESHING…" : "REFRESH STATS ↻"}
        </button>
      </div>
    </div>
  );
}
