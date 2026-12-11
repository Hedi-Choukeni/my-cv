import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  Code2,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Gamepad2,
  GitBranch,
  Globe,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Languages,
  Layers,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../utils/soundEngine';
import { PROFILE_DATA } from '../../data/profile';
import { GAME_DEV_SKILLS_DATA, SOFTWARE_SKILLS_DATA } from '../../data/skills';
import { EDUCATION_DATA } from '../../data/education';
import { PROJECTS_DATA } from '../../data/projects';
import { ACHIEVEMENTS_DATA } from '../../data/achievements';
import { CONTACT_DATA } from '../../data/contact';
import { POSTERS_DATA } from '../../data/posters';
import type { PortfolioPanelId, ProjectItem } from '../../types/portfolio';

const PANEL_META: Record<
  PortfolioPanelId,
  { title: string; subtitle: string; badge: string; gradient: string }
> = {
  software_engineering: {
    title: 'SOFTWARE ENGINEERING',
    subtitle: 'Main Computer',
    badge: 'Core Stack & Fundamentals',
    gradient: 'from-sky-500 to-indigo-600',
  },
  game_development: {
    title: 'GAME DEVELOPMENT',
    subtitle: 'Gaming PC',
    badge: 'Unreal Engine 5 & Game Design',
    gradient: 'from-violet-500 to-fuchsia-600',
  },
  education: {
    title: 'EDUCATION',
    subtitle: 'Study Bookshelf',
    badge: 'Must University',
    gradient: 'from-emerald-500 to-teal-600',
  },
  projects: {
    title: 'MY PROJECTS',
    subtitle: 'Project Monitor',
    badge: 'Internship & Personal Builds',
    gradient: 'from-amber-500 to-orange-600',
  },
  achievements: {
    title: 'MILESTONES & EXPERIENCE',
    subtitle: 'Trophy Shelf',
    badge: 'Verified Portfolio History',
    gradient: 'from-yellow-500 to-amber-600',
  },
  contact: {
    title: 'CONTACT ME',
    subtitle: 'Smartphone',
    badge: 'Ezzahra, Tunisia',
    gradient: 'from-cyan-500 to-blue-600',
  },
  about: {
    title: 'ABOUT ME',
    subtitle: 'Personal Notebook',
    badge: 'Hedi Choukeni',
    gradient: 'from-orange-500 to-rose-500',
  },
  posters: {
    title: 'MY INTERESTS',
    subtitle: 'Bedroom Wall Posters',
    badge: 'Tech & Creative Pillars',
    gradient: 'from-pink-500 to-purple-600',
  },
};

function ProjectDetailModalView({
  project,
  onBack,
}: {
  project: ProjectItem;
  onBack: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
    >
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to All Projects</span>
      </button>

      <div
        className={`rounded-2xl bg-gradient-to-br ${project.previewGradient} p-5 text-white shadow-md`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-black/25 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider">
            {project.numberLabel} · {project.year}
          </span>
          {project.isProfessionalExperience && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white text-slate-900 px-3 py-0.5 text-[11px] font-bold">
              <Briefcase className="h-3 w-3 text-sky-600" />
              Professional Internship Experience
            </span>
          )}
        </div>
        <h3 className="font-display mt-3 text-2xl font-bold">{project.title}</h3>
        {project.company && (
          <p className="text-sm font-semibold text-white/90">{project.company}</p>
        )}
        <p className="mt-1 text-xs text-white/80">{project.projectType}</p>
      </div>

      {/* Screenshot Placeholder or Actual Image */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
        {project.screenshotUrl ? (
          <img
            src={project.screenshotUrl}
            alt={project.title}
            className="h-48 w-full object-cover"
          />
        ) : (
          <div className="flex h-32 flex-col items-center justify-center px-4 text-center text-slate-400">
            <ImageIcon className="h-6 w-6 mb-1.5" />
            <span className="text-xs font-medium text-slate-500">
              Project Screenshot Slot — Add image path in{' '}
              <code className="font-mono-code bg-slate-200/70 px-1 py-0.5 rounded text-[11px]">
                src/data/projects.ts
              </code>
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
          Overview
        </div>
        <p className="text-sm leading-relaxed text-slate-700">{project.description}</p>

        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mt-4 mb-2">
          Key Contributions & Details
        </div>
        <ul className="space-y-1.5 text-sm text-slate-700">
          {project.highlights.map((h) => (
            <li key={h} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Configurable External Links (never invented) */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>View on GitHub</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-500 border border-slate-200">
            <GitBranch className="h-3.5 w-3.5" />
            <span>GitHub link not yet attached</span>
          </span>
        )}

        {project.liveDemoUrl ? (
          <a
            href={project.liveDemoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Live Demo</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-500 border border-slate-200">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Demo link configurable later</span>
          </span>
        )}
      </div>
    </motion.div>
  );
}

function PanelBody({ panel }: { panel: PortfolioPanelId }) {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const handleCopy = (val: string) => {
    void navigator.clipboard?.writeText(val);
    setCopiedValue(val);
    setTimeout(() => setCopiedValue(null), 1800);
  };

  switch (panel) {
    case 'software_engineering':
      return (
        <div>
          <p className="text-sm text-slate-600 mb-5">{SOFTWARE_SKILLS_DATA.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-sky-50/70 p-4 border border-sky-200/80"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                <Code2 className="h-4 w-4 text-sky-600" />
                <span>Programming Languages</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SOFTWARE_SKILLS_DATA.languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-slate-800 border border-sky-200 shadow-xs"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="rounded-2xl bg-indigo-50/70 p-4 border border-indigo-200/80"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                <Globe className="h-4 w-4 text-indigo-600" />
                <span>Web Development</span>
              </div>
              <ul className="space-y-2 text-sm text-slate-700">
                {SOFTWARE_SKILLS_DATA.webDevelopment.map((item) => (
                  <li key={item} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 border border-indigo-100">
                    <span className="h-2 w-2 rounded-full bg-indigo-500" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                <Wrench className="h-4 w-4 text-slate-700" />
                <span>Tools & Engineering Practices</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SOFTWARE_SKILLS_DATA.toolsAndPractices.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                <Layers className="h-4 w-4 text-violet-600" />
                <span>Applied Desktop & Storage Stack</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SOFTWARE_SKILLS_DATA.desktopAndStorageExposure.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      );

    case 'game_development':
      return (
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 p-4 text-white">
            <div className="flex items-center gap-2.5">
              <Gamepad2 className="h-5 w-5 text-amber-300" />
              <div>
                <div className="text-sm font-bold">{GAME_DEV_SKILLS_DATA.engineLabel}</div>
                <div className="text-xs text-violet-100">Primary 3D Engine & Prototyping</div>
              </div>
            </div>
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
              Blueprint Visual Scripting
            </span>
          </div>

          <p className="text-sm text-slate-600 mb-4">{GAME_DEV_SKILLS_DATA.summary}</p>

          <div className="rounded-2xl bg-violet-50/70 p-4 border border-violet-200/80 mb-4">
            <div className="text-sm font-bold text-slate-900 mb-2.5">
              Game Development Skills
            </div>
            <div className="flex flex-wrap gap-2">
              {GAME_DEV_SKILLS_DATA.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-violet-900 border border-violet-200"
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>

          <div className="text-sm font-bold text-slate-900 mb-2.5">
            Game Projects
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {GAME_DEV_SKILLS_DATA.featuredGames.map((game) => (
              <div
                key={game.title}
                className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
                    {game.engineOrGenre}
                  </span>
                  <span className="font-mono-code text-xs text-slate-500">{game.year}</span>
                </div>
                <h3 className="mt-1 text-base font-bold text-slate-900">{game.title}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {game.description}
                </p>
                <ul className="mt-3 space-y-1 text-xs text-slate-700">
                  {game.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-500" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      );

    case 'education':
      return (
        <div className="space-y-4">
          {EDUCATION_DATA.degrees.map((deg) => (
            <motion.div
              key={deg.institution}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-emerald-50/75 p-5 border border-emerald-200/80"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-bold text-slate-900">
                      {deg.degree}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-emerald-800">
                      {deg.institution} · {deg.location}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                  {deg.period}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-700 leading-relaxed">{deg.summary}</p>

              <div className="mt-4 rounded-xl bg-white p-4 border border-emerald-100">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2.5">
                  <BookOpen className="h-4 w-4" />
                  <span>Relevant Coursework</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {deg.coursework.map((course) => (
                    <div
                      key={course}
                      className="flex items-center gap-2 rounded-lg bg-emerald-50/60 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      <span>{course}</span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-3 text-xs font-medium text-emerald-900/85">
                • {deg.activeNote}
              </p>
            </motion.div>
          ))}
        </div>
      );

    case 'projects':
      if (selectedProject) {
        return (
          <ProjectDetailModalView
            project={selectedProject}
            onBack={() => setSelectedProject(null)}
          />
        );
      }

      return (
        <div>
          <p className="text-xs sm:text-sm text-slate-600 mb-4">
            Select any project below to inspect full details, highlights, and configurable links.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROJECTS_DATA.items.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedProject(proj)}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl bg-white text-left border border-slate-200 shadow-xs hover:border-amber-400 hover:shadow-md transition cursor-pointer"
              >
                <div className="w-full">
                  <div
                    className={`relative h-24 bg-gradient-to-br ${proj.previewGradient} p-4 flex flex-col justify-between text-white`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {proj.numberLabel}
                      </span>
                      <span className="font-mono-code text-[11px] font-semibold text-white/90">
                        {proj.year}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-white/95 truncate">
                      {proj.company ? `${proj.company} · ` : ''}
                      {proj.projectType}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-700 transition">
                        {proj.title}
                      </h3>
                      {proj.isProfessionalExperience && (
                        <span className="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">
                          Internship
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {proj.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {proj.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex w-full items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs font-semibold text-amber-700">
                  <span>Inspect Project Details</span>
                  <Compass className="h-3.5 w-3.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      );

    case 'achievements':
      return (
        <div>
          <p className="text-xs sm:text-sm text-slate-600 mb-4">{ACHIEVEMENTS_DATA.note}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {ACHIEVEMENTS_DATA.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-amber-50/60 p-4 border border-amber-200/80"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/75 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                    <Trophy className="h-3 w-3" />
                    {item.category}
                  </span>
                  <span className="font-mono-code text-[11px] font-semibold text-slate-500">
                    {item.period}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <div className="text-xs font-semibold text-amber-800 mt-0.5">
                  {item.context}
                </div>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      );

    case 'contact':
      return (
        <div className="space-y-4">
          {/* Location & Availability */}
          <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-cyan-50 p-4 border border-sky-200/80">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-sky-600" />
              <span>{CONTACT_DATA.location}</span>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-700">
              {CONTACT_DATA.availability}
            </p>
          </div>

          {/* Direct Emails */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Email Addresses
            </div>
            <div className="space-y-2">
              {CONTACT_DATA.emails.map((email) => (
                <div
                  key={email}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 border border-slate-200"
                >
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-sky-700 hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>{email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(email)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                  >
                    {copiedValue === email ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Direct Phone Numbers */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
              Phone Numbers
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CONTACT_DATA.phones.map((phone) => (
                <div
                  key={phone}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 border border-slate-200"
                >
                  <a
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-800 hover:text-sky-700"
                  >
                    <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(phone)}
                    className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                    aria-label={`Copy ${phone}`}
                  >
                    {copiedValue === phone ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Social Links (only active when real URLs are provided) */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Professional Links
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CONTACT_DATA.socials.map((soc) =>
                soc.url ? (
                  <a
                    key={soc.label}
                    href={soc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl bg-white p-3 border border-slate-200 hover:border-sky-400 transition"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{soc.label}</div>
                      <div className="text-[11px] text-slate-500">{soc.handle}</div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-sky-600" />
                  </a>
                ) : (
                  <div
                    key={soc.label}
                    className="rounded-xl bg-slate-50 p-3 border border-dashed border-slate-300 text-slate-400"
                  >
                    <div className="text-xs font-bold text-slate-600">{soc.label}</div>
                    <div className="text-[11px]">Pending URL configuration</div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      );

    case 'about':
      return (
        <div className="space-y-4">
          <div className="rounded-2xl bg-orange-50/75 p-4 border border-orange-200/80">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
              <User className="h-4 w-4 text-orange-600" />
              <span>Personal Introduction</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{PROFILE_DATA.notebookIntro}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2.5">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>Core Strengths</span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                {PROFILE_DATA.strengths.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2.5">
                <Heart className="h-4 w-4 text-rose-500" />
                <span>Interests</span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                {PROFILE_DATA.interests.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white p-4 border border-slate-200">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2.5">
                <Languages className="h-4 w-4 text-sky-600" />
                <span>Languages</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {PROFILE_DATA.languages.map((l) => (
                  <span
                    key={l.language}
                    className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    {l.language} — <span className="text-sky-700">{l.level}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 border border-slate-200">
              <div className="text-sm font-bold text-slate-900 mb-1.5">
                Current Professional Direction
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {PROFILE_DATA.currentDirection}
              </p>
            </div>
          </div>
        </div>
      );

    case 'posters':
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {POSTERS_DATA.items.map((poster) => (
            <div
              key={poster.id}
              className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs"
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                  style={{ backgroundColor: poster.accentColor }}
                >
                  <ImageIcon className="h-4 w-4" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {poster.theme}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900">{poster.title}</h3>
              <div className="text-xs font-semibold text-slate-500">{poster.subtitle}</div>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {poster.story}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {poster.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
  }
}

export function InformationPanel() {
  const activePanel = useGameStore((s) => s.activePanel);
  const closePanel = useGameStore((s) => s.closePanel);
  const discoveredObjects = useGameStore((s) => s.discoveredObjects);
  const hasShownCompletion = useGameStore((s) => s.hasShownCompletion);

  const handleClose = useCallback(() => {
    soundEngine.playUIClose();
    closePanel();
  }, [closePanel]);

  useEffect(() => {
    if (!activePanel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePanel, handleClose]);

  useEffect(() => {
    if (hasShownCompletion) {
      soundEngine.playCompletionFanfare();
    }
  }, [hasShownCompletion]);

  const meta = activePanel ? PANEL_META[activePanel] : null;

  return (
    <AnimatePresence>
      {activePanel && meta && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 p-3 sm:p-6 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white/95 shadow-2xl border border-white/60 backdrop-blur-xl"
          >
            {/* Panel Header */}
            <div
              className={`flex items-center justify-between gap-4 bg-gradient-to-r ${meta.gradient} px-5 py-4 sm:px-6 text-white`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
                    {meta.badge}
                  </span>
                  <span className="text-xs text-white/85">{meta.subtitle}</span>
                </div>
                <h2 className="font-display mt-1 text-xl sm:text-2xl font-bold text-white">
                  {meta.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30 transition cursor-pointer"
                aria-label="Close panel"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="panel-scroll overflow-y-auto p-5 sm:p-6 text-slate-800">
              <PanelBody panel={activePanel} />
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/90 px-5 py-3 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <FolderGit2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Discovered {discoveredObjects.length} of 8 bedroom objects</span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={PROFILE_DATA.cvPdfPath}
                  download={PROFILE_DATA.cvFileName}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-1 font-semibold text-amber-900 hover:bg-amber-200 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download CV</span>
                </a>
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl bg-slate-200/80 px-3 py-1 font-semibold text-slate-700 hover:bg-slate-300/80 transition cursor-pointer"
                >
                  ESC to Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
