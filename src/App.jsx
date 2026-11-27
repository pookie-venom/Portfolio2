import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import IntroSequence from "./components/IntroSequence.jsx";
import CyberpunkLoader from "./components/CyberpunkLoader.jsx";
import Portfolio from "./components/Portfolio.jsx";

export default function App() {
  const [phase, setPhase] = useState("intro");

  return (
    <div className="min-h-screen bg-void text-white">
      <AnimatePresence mode="wait">
        {phase === "intro" && (
          <motion.main
            key="intro"
            data-phase="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <IntroSequence onComplete={() => setPhase("loading")} />
          </motion.main>
        )}

        {phase === "loading" && (
          <motion.div
            key="loading"
            data-phase="loading"
            className="min-h-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <CyberpunkLoader onLoaded={() => setPhase("portfolio")} />
          </motion.div>
        )}

        {phase === "portfolio" && (
          <motion.div
            key="portfolio"
            data-phase="portfolio"
            className="min-h-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <nav className="flex min-h-16 items-center justify-end border-b border-white/10 px-6 sm:px-10">
              <button
                className="font-mono text-[0.65rem] tracking-[0.16em] text-cyan transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
                onClick={() => setPhase("intro")}
                type="button"
              >
                REPLAY INTRO
              </button>
            </nav>
            <Portfolio onReplayIntro={() => setPhase("intro")} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
