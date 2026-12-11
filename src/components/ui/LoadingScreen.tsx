import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface LoadingScreenProps {
  visible: boolean;
  progress: number;
  message?: string;
}

export function LoadingScreen({
  visible,
  progress,
  message = 'Preparing a warm stylized world for you...',
}: LoadingScreenProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeInOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#0f131b] via-[#151b26] to-[#1b2230] px-6 text-white"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col items-center text-center max-w-md w-full"
          >
            {/* Project Emblem */}
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/30">
              <Sparkles className="h-8 w-8 text-white" />
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-wide text-amber-50">
              MY WORLD
            </h1>
            <p className="mt-2 text-sm sm:text-base text-sky-100/80">{message}</p>

            {/* Progress Bar */}
            <div className="mt-8 w-full">
              <div className="h-3 w-full overflow-hidden rounded-full bg-white/10 p-0.5 backdrop-blur-sm">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400"
                  initial={{ width: '0%' }}
                  animate={{ width: `${clamped}%` }}
                  transition={{ ease: 'easeOut', duration: 0.2 }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-sky-200/75">
                <span>Loading 3D Environment</span>
                <span className="font-mono-code">{clamped}%</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
