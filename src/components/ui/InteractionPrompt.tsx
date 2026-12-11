import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { inputState } from '../../utils/inputState';

export function InteractionPrompt() {
  const phase = useGameStore((s) => s.phase);
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const isTouch = useGameStore((s) => s.isTouchDevice);

  const visible = phase === 'exploring' && nearby !== null;

  return (
    <AnimatePresence>
      {visible && nearby && (
        <motion.div
          key={nearby.id}
          initial={{ y: 16, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 12, opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.18 }}
          className="pointer-events-none fixed bottom-24 sm:bottom-8 left-1/2 z-20 -translate-x-1/2 px-4"
        >
          <button
            type="button"
            onClick={() => {
              inputState.interactQueued = true;
            }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-slate-900/80 px-4 py-2.5 text-left text-white shadow-xl backdrop-blur-md border border-amber-300/35 hover:bg-slate-900/95 transition cursor-pointer"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400 font-display text-sm font-bold text-slate-950 shadow-sm">
              {isTouch ? <Sparkles className="h-4 w-4" /> : 'E'}
            </span>
            <div>
              <div className="text-xs sm:text-sm font-bold text-amber-100">
                {nearby.prompt}
              </div>
              {nearby.subtitle && (
                <div className="text-[11px] text-slate-300">{nearby.subtitle}</div>
              )}
            </div>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
