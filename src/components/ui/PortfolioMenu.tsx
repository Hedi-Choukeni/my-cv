import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Code2,
  Compass,
  Download,
  FileText,
  FolderGit2,
  Gamepad2,
  GraduationCap,
  Image as ImageIcon,
  Mail,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import type { PortfolioPanelId } from '../../types/portfolio';
import { PROFILE_DATA } from '../../data/profile';
import { soundEngine } from '../../utils/soundEngine';

const MENU_ITEMS: {
  id: PortfolioPanelId;
  label: string;
  desc: string;
  icon: typeof User;
  walkTarget: [number, number, number];
}[] = [
    {
      id: 'about',
      label: 'About Me',
      desc: 'Personal story, strengths, languages & interests',
      icon: User,
      walkTarget: [-2.25, 0.8, 1.75],
    },
    {
      id: 'projects',
      label: 'My Projects',
      desc: 'Poulina Internship, Once, Dineri, Chasing Game & Luca',
      icon: FolderGit2,
      walkTarget: [1.25, 0.8, -2.3],
    },
    {
      id: 'software_engineering',
      label: 'Software Engineering',
      desc: 'C, Python, Java, HTML/CSS/JS, Web & Git',
      icon: Code2,
      walkTarget: [-1.4, 0.8, -2.25],
    },
    {
      id: 'game_development',
      label: 'Game Development',
      desc: 'Unreal Engine 5, Blueprints, Chasing Game & Luca',
      icon: Gamepad2,
      walkTarget: [-3.45, 0.8, -2.0],
    },
    {
      id: 'education',
      label: 'Education',
      desc: 'Must University — B.Sc. Software Engineering',
      icon: GraduationCap,
      walkTarget: [-3.85, 0.8, -0.1],
    },
    {
      id: 'achievements',
      label: 'Milestones',
      desc: 'Completed builds, internship & academic progress',
      icon: Trophy,
      walkTarget: [3.75, 0.8, -2.55],
    },
    {
      id: 'posters',
      label: 'My Interests',
      desc: 'Unreal Engine, AI/ML, Web Dev & Gaming',
      icon: ImageIcon,
      walkTarget: [2.15, 0.8, 1.9],
    },
    {
      id: 'contact',
      label: 'Contact Me',
      desc: 'Emails, phone numbers & Ezzahra, Tunisia',
      icon: Mail,
      walkTarget: [3.7, 0.8, -0.25],
    },
  ];

export function PortfolioMenu() {
  const show = useGameStore((s) => s.showPortfolioMenu);
  const setShow = useGameStore((s) => s.setShowPortfolioMenu);
  const setShowOverview = useGameStore((s) => s.setShowPortfolioOverview);
  const openPanel = useGameStore((s) => s.openPanel);
  const discovered = useGameStore((s) => s.discoveredObjects);
  const scene = useGameStore((s) => s.scene);
  const setGuidedTarget = useGameStore((s) => s.setGuidedTarget);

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
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl border border-white/60"
          >
            <div className="flex items-center justify-between bg-slate-900 px-6 py-4 text-white">
              <div>
                <h2 className="font-display text-xl font-bold">Portfolio Quick Menu</h2>
                <p className="text-xs text-slate-300">
                  Open any section directly or guide your character in Hedi&apos;s room
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShow(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="panel-scroll grid max-h-[64vh] grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto p-5">
              {MENU_ITEMS.map((item) => {
                const Icon = item.icon;
                const isFound = discovered.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50 p-3 border border-slate-200/80"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playInteract();
                        openPanel(item.id);
                      }}
                      className="flex flex-1 items-center gap-3 text-left cursor-pointer group"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 group-hover:bg-amber-400 group-hover:text-slate-950 transition">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                          <span>{item.label}</span>
                          {isFound && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">{item.desc}</div>
                      </div>
                    </button>

                    {scene === 'bedroom' && (
                      <button
                        type="button"
                        title="Walk character here"
                        onClick={() => {
                          setGuidedTarget(item.walkTarget);
                          setShow(false);
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-slate-600 border border-slate-200 hover:bg-sky-50 hover:text-sky-600 transition cursor-pointer"
                      >
                        <Compass className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setShowOverview(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
              >
                <FileText className="h-3.5 w-3.5 text-sky-600" />
                <span>Skip Exploration (Full Overview)</span>
              </button>

              <a
                href={PROFILE_DATA.cvPdfPath}
                download={PROFILE_DATA.cvFileName}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download CV (PDF)</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
