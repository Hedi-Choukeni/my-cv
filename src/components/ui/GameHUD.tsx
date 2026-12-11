import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  FileText,
  HelpCircle,
  Home,
  LayoutGrid,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PROFILE_DATA } from '../../data/profile';
import { ALL_PORTFOLIO_PANELS, useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../utils/soundEngine';

export function GameHUD() {
  const phase = useGameStore((s) => s.phase);
  const scene = useGameStore((s) => s.scene);
  const discoveredObjects = useGameStore((s) => s.discoveredObjects);
  const showCompletionBanner = useGameStore((s) => s.showCompletionBanner);
  const dismissCompletionBanner = useGameStore((s) => s.dismissCompletionBanner);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const setShowControlsHelp = useGameStore((s) => s.setShowControlsHelp);
  const setShowPortfolioMenu = useGameStore((s) => s.setShowPortfolioMenu);
  const setShowPortfolioOverview = useGameStore((s) => s.setShowPortfolioOverview);
  const transitionLabel = useGameStore((s) => s.transitionLabel);

  if (phase === 'welcome') return null;

  const totalObjects = ALL_PORTFOLIO_PANELS.length;
  const discoveredCount = discoveredObjects.length;

  const handleToggleSound = () => {
    const next = !soundEnabled;
    toggleSound();
    soundEngine.setEnabled(next);
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-3.5 sm:p-5">
        {/* Left Identity & Environment Pill */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center gap-2.5 rounded-2xl bg-slate-900/65 px-3.5 py-2 text-white shadow-lg backdrop-blur-md border border-white/15">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-display font-bold text-sm">
              HC
            </div>
            <div className="leading-tight">
              <div className="text-xs sm:text-sm font-bold text-white">
                {PROFILE_DATA.developerName}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-sky-200/85">
                {scene === 'exterior' ? (
                  <>
                    <Trees className="h-3 w-3 text-emerald-400" />
                    <span>House Exterior</span>
                  </>
                ) : (
                  <>
                    <Home className="h-3 w-3 text-amber-300" />
                    <span>Hedi&apos;s Bedroom Studio</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Objective & Discovery Counter */}
          <div className="inline-flex items-center gap-2 self-start rounded-xl bg-slate-900/55 px-3 py-1.5 text-[11px] sm:text-xs font-medium text-amber-100 backdrop-blur-md border border-white/10">
            <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            <span>
              {scene === 'exterior'
                ? 'Explore the garden & approach the front door to enter'
                : 'Explore the room and discover my story'}
            </span>
            {scene === 'bedroom' && (
              <span className="ml-1 rounded-full bg-amber-400/20 px-2 py-0.5 font-mono-code text-[11px] font-semibold text-amber-300">
                {discoveredCount}/{totalObjects}
              </span>
            )}
          </div>
        </div>

        {/* Right Utility Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <a
            href={PROFILE_DATA.cvPdfPath}
            download={PROFILE_DATA.cvFileName}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/70 px-3 py-2 text-xs font-semibold text-amber-200 backdrop-blur-md border border-white/15 hover:bg-slate-800/90 transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download CV</span>
            <span className="sm:hidden">CV</span>
          </a>

          <button
            type="button"
            onClick={() => setShowPortfolioOverview(true)}
            title="Skip Exploration / Full Portfolio Overview"
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl bg-slate-900/65 px-3 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md border border-white/15 hover:bg-slate-800/80 transition cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-sky-300" />
            <span>Overview</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next =
                graphicsQuality === 'high'
                  ? 'medium'
                  : graphicsQuality === 'medium'
                    ? 'low'
                    : 'high';
              setGraphicsQuality(next);
            }}
            title="Cycle graphics quality (Low / Medium / High)"
            className="hidden lg:inline-flex items-center rounded-xl bg-slate-950/65 px-3 py-2 text-xs font-semibold text-slate-100 backdrop-blur-md border border-white/15 hover:bg-slate-900/85 transition cursor-pointer"
          >
            Quality: {graphicsQuality.charAt(0).toUpperCase() + graphicsQuality.slice(1)}
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/65 text-white backdrop-blur-md border border-white/15 hover:bg-slate-800/80 transition cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-amber-300" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-300" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowControlsHelp(true)}
            title="Controls help"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900/65 text-white backdrop-blur-md border border-white/15 hover:bg-slate-800/80 transition cursor-pointer"
          >
            <HelpCircle className="h-4 w-4 text-sky-300" />
          </button>

          <button
            type="button"
            onClick={() => setShowPortfolioMenu(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md hover:bg-amber-300 transition cursor-pointer"
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {/* Door / Scene Transition Cinematic Overlay */}
      <AnimatePresence>
        {phase === 'door_entering' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center text-white px-6"
            >
              <p className="font-display text-2xl sm:text-3xl font-semibold text-amber-200">
                {transitionLabel}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Celebration Banner */}
      <AnimatePresence>
        {showCompletionBanner && (
          <motion.div
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            className="fixed top-20 left-1/2 z-30 -translate-x-1/2 w-[92%] max-w-md"
          >
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-emerald-500/95 to-teal-500/95 px-4 py-3 text-white shadow-xl backdrop-blur-md border border-white/25">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-amber-200" />
                <span className="text-xs sm:text-sm font-bold">
                  You discovered my world. Thanks for exploring!
                </span>
              </div>
              <button
                type="button"
                onClick={dismissCompletionBanner}
                className="rounded-lg p-1 hover:bg-white/20 transition cursor-pointer"
                aria-label="Dismiss completion banner"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
