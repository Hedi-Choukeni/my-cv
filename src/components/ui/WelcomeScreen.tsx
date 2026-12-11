import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Download, FileText, Volume2, VolumeX } from 'lucide-react';
import { PROFILE_DATA } from '../../data/profile';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../utils/soundEngine';

export function WelcomeScreen() {
  const phase = useGameStore((s) => s.phase);
  const startAdventure = useGameStore((s) => s.startAdventure);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const setShowPortfolioOverview = useGameStore((s) => s.setShowPortfolioOverview);

  const handleBegin = () => {
    soundEngine.playInteract();
    startAdventure();
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    toggleSound();
    soundEngine.setEnabled(next);
  };

  return (
    <AnimatePresence>
      {phase === 'welcome' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-5 sm:p-8"
        >
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <motion.div
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-slate-900/50 px-4 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-md border border-white/15"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {PROFILE_DATA.developerName} · {PROFILE_DATA.roleTitle}
              </span>
            </motion.div>

            <div className="pointer-events-auto flex items-center gap-2">
              <motion.a
                href={PROFILE_DATA.cvPdfPath}
                download={PROFILE_DATA.cvFileName}
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.18 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/50 px-3.5 py-1.5 text-xs font-semibold text-amber-200 backdrop-blur-md border border-white/15 hover:bg-slate-900/75 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download CV</span>
              </motion.a>

              <motion.button
                type="button"
                onClick={handleToggleSound}
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.22 }}
                className="flex items-center gap-2 rounded-full bg-slate-900/50 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md border border-white/15 hover:bg-slate-900/75 transition cursor-pointer"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-4 w-4 text-amber-300" />
                    <span className="hidden sm:inline">Sound On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4 text-white/70" />
                    <span className="hidden sm:inline">Sound Muted</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {/* Center-Bottom Hero Welcome Card */}
          <div className="mx-auto mb-3 sm:mb-7 flex w-full max-w-xl flex-col items-center text-center">
            <motion.div
              initial={{ y: 24, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto w-full rounded-3xl bg-slate-950/65 px-6 py-7 sm:px-10 sm:py-8 text-white shadow-2xl backdrop-blur-xl border border-white/15"
            >
              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white drop-shadow-sm"
              >
                {PROFILE_DATA.worldTitle}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-2 text-sm sm:text-base font-semibold text-amber-300"
              >
                &ldquo;{PROFILE_DATA.welcomeSubtitle}&rdquo;
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.42 }}
                className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-100/90"
              >
                {PROFILE_DATA.welcomeIntro}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.54 }}
                className="mt-6 flex flex-col items-center gap-3"
              >
                <button
                  type="button"
                  onClick={handleBegin}
                  className="group relative inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 px-7 py-3.5 text-sm sm:text-base font-bold text-slate-950 shadow-xl shadow-amber-500/20 transition hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <Compass className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" />
                  <span>ENTER MY WORLD</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setShowPortfolioOverview(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-1.5 font-medium text-sky-100 hover:bg-white/20 transition cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-amber-300" />
                    <span>Skip Exploration (Classic Overview)</span>
                  </button>
                  <a
                    href={PROFILE_DATA.cvPdfPath}
                    download={PROFILE_DATA.cvFileName}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-1.5 font-medium text-amber-200 hover:bg-white/20 transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download CV (PDF)</span>
                  </a>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
