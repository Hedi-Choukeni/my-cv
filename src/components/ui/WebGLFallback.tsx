import { AlertTriangle, Download, FileText, LayoutGrid } from 'lucide-react';
import { PROFILE_DATA } from '../../data/profile';
import { useGameStore } from '../../store/gameStore';

export function WebGLFallback() {
  const setShowPortfolioMenu = useGameStore((s) => s.setShowPortfolioMenu);
  const setShowPortfolioOverview = useGameStore((s) => s.setShowPortfolioOverview);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-800 px-6 text-center text-white">
      <div className="max-w-md rounded-3xl bg-white/10 p-8 backdrop-blur-md border border-white/20">
        <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-amber-400" />
        <h1 className="font-display text-3xl font-bold">{PROFILE_DATA.worldTitle}</h1>
        <p className="mt-1 text-xs font-semibold text-amber-300">
          {PROFILE_DATA.developerName} · {PROFILE_DATA.roleTitle}
        </p>
        <p className="mt-3 text-sm text-slate-200">
          Your browser or device does not currently have WebGL 3D rendering enabled. You can
          still explore Hedi&apos;s complete portfolio and download the CV below.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPortfolioOverview(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>Open Full Overview</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPortfolioMenu(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/25 transition cursor-pointer"
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Quick Menu</span>
          </button>
          <a
            href={PROFILE_DATA.cvPdfPath}
            download={PROFILE_DATA.cvFileName}
            className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-amber-200 hover:bg-white/25 transition"
          >
            <Download className="h-4 w-4" />
            <span>Download CV</span>
          </a>
        </div>
      </div>
    </div>
  );
}
