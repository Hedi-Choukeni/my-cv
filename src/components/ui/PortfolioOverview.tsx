import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  Code2,
  Download,
  Gamepad2,
  GraduationCap,
  Languages,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { PROFILE_DATA } from '../../data/profile';
import { EDUCATION_DATA } from '../../data/education';
import { GAME_DEV_SKILLS_DATA, SOFTWARE_SKILLS_DATA } from '../../data/skills';
import { PROJECTS_DATA } from '../../data/projects';
import { CONTACT_DATA } from '../../data/contact';

/**
 * Conventional "Skip Exploration" Portfolio Overview modal.
 * Gives immediate, accessible access to Hedi Choukeni's complete CV & projects.
 */
export function PortfolioOverview() {
  const show = useGameStore((s) => s.showPortfolioOverview);
  const setShow = useGameStore((s) => s.setShowPortfolioOverview);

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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl border border-white/60"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 px-6 py-4 text-white">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold">
                  {PROFILE_DATA.developerName}
                </h2>
                <p className="text-xs sm:text-sm text-amber-300">
                  {PROFILE_DATA.roleTitle} · {PROFILE_DATA.location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={PROFILE_DATA.cvPdfPath}
                  download={PROFILE_DATA.cvFileName}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CV</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShow(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition cursor-pointer"
                  aria-label="Close overview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Complete Portfolio Summary */}
            <div className="panel-scroll overflow-y-auto p-5 sm:p-6 space-y-6 text-slate-800">
              {/* Summary */}
              <section className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Professional Summary
                </h3>
                <p className="text-sm leading-relaxed text-slate-700">
                  {PROFILE_DATA.professionalSummary}
                </p>
              </section>

              {/* Education & Languages */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-emerald-50/70 p-4 border border-emerald-200/80">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                    <GraduationCap className="h-4 w-4 text-emerald-700" />
                    <span>Education</span>
                  </div>
                  {EDUCATION_DATA.degrees.map((d) => (
                    <div key={d.institution}>
                      <div className="text-sm font-bold text-slate-900">{d.degree}</div>
                      <div className="text-xs font-semibold text-emerald-800">
                        {d.institution} · {d.period}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {d.coursework.map((c) => (
                          <span
                            key={c}
                            className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 border border-emerald-200"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                    <Languages className="h-4 w-4 text-sky-600" />
                    <span>Languages & Core Strengths</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {PROFILE_DATA.languages.map((l) => (
                      <span
                        key={l.language}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 border border-slate-200"
                      >
                        {l.language} ({l.level})
                      </span>
                    ))}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {PROFILE_DATA.strengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* Skills */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-sky-50/60 p-4 border border-sky-200/70">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                    <Code2 className="h-4 w-4 text-sky-600" />
                    <span>Software & Web Skills</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {SOFTWARE_SKILLS_DATA.languages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-800 border border-sky-200"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600">
                    {SOFTWARE_SKILLS_DATA.webDevelopment.join(' · ')} ·{' '}
                    {SOFTWARE_SKILLS_DATA.toolsAndPractices.join(' · ')}
                  </p>
                </div>

                <div className="rounded-2xl bg-violet-50/60 p-4 border border-violet-200/70">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                    <Gamepad2 className="h-4 w-4 text-violet-600" />
                    <span>Game Development</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {GAME_DEV_SKILLS_DATA.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-violet-900 border border-violet-200"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              </section>

              {/* Experience & All 5 Projects */}
              <section>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  <span>Experience & Projects</span>
                </div>
                <div className="space-y-3">
                  {PROJECTS_DATA.items.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-white p-4 border border-slate-200"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{p.title}</span>
                          {p.isProfessionalExperience && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-sky-800">
                              <Briefcase className="h-3 w-3" />
                              Internship · {p.company}
                            </span>
                          )}
                        </div>
                        <span className="font-mono-code text-xs text-slate-500">{p.year}</span>
                      </div>
                      <div className="text-xs font-medium text-slate-500 mt-0.5">
                        {p.projectType}
                      </div>
                      <p className="mt-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {p.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Contact */}
              <section className="rounded-2xl bg-slate-900 p-4 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 text-xs sm:text-sm">
                    <div className="flex items-center gap-2 font-bold text-amber-300">
                      <MapPin className="h-4 w-4" />
                      <span>{CONTACT_DATA.location}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {CONTACT_DATA.emails.map((e) => (
                        <a key={e} href={`mailto:${e}`} className="inline-flex items-center gap-1.5 hover:text-amber-300">
                          <Mail className="h-3.5 w-3.5" />
                          {e}
                        </a>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {CONTACT_DATA.phones.map((ph) => (
                        <a key={ph} href={`tel:${ph.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 hover:text-amber-300">
                          <Phone className="h-3.5 w-3.5" />
                          {ph}
                        </a>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShow(false)}
                    className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition cursor-pointer"
                  >
                    Return to 3D World
                  </button>
                </div>
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
