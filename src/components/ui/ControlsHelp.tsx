import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Keyboard, Mouse, Smartphone, X } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function ControlsHelp() {
  const show = useGameStore((s) => s.showControlsHelp);
  const setShow = useGameStore((s) => s.setShowControlsHelp);

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShow(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show, setShow]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShow(false)}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl border border-white/60"
          >
            <div className="flex items-center justify-between bg-slate-900 px-6 py-4 text-white">
              <h2 className="font-display text-xl font-bold">Controls & Exploration</h2>
              <button
                type="button"
                onClick={() => setShow(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5 text-slate-800">
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                <div className="flex items-center gap-2 text-sm font-bold mb-3">
                  <Keyboard className="h-4 w-4 text-amber-600" />
                  <span>Desktop Keyboard</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm">
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-slate-100">
                    <span>Move</span>
                    <kbd className="font-mono-code font-bold text-slate-700">W A S D</kbd>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-slate-100">
                    <span>Run</span>
                    <kbd className="font-mono-code font-bold text-slate-700">SHIFT</kbd>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-slate-100">
                    <span>Jump</span>
                    <kbd className="font-mono-code font-bold text-slate-700">SPACE</kbd>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-slate-100">
                    <span>Interact</span>
                    <kbd className="font-mono-code font-bold text-slate-700">E</kbd>
                  </div>
                  <div className="col-span-2 flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-slate-100">
                    <span>Close Active Panel</span>
                    <kbd className="font-mono-code font-bold text-slate-700">ESC</kbd>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                <div className="flex items-center gap-2 text-sm font-bold mb-2">
                  <Mouse className="h-4 w-4 text-sky-600" />
                  <span>Mouse & Clicks</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  Drag anywhere on the scene to orbit the camera, scroll to zoom, and click
                  directly on the door or bedroom objects to interact.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                <div className="flex items-center gap-2 text-sm font-bold mb-2">
                  <Smartphone className="h-4 w-4 text-emerald-600" />
                  <span>Touch / Mobile</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  Use the virtual joystick to move, drag the screen to rotate the camera, tap the
                  Interact button when near objects, or use the Menu for guided navigation.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
