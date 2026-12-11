import type { ProjectsData } from '../types/portfolio';

/**
 * CENTRALIZED PROJECTS & INTERNSHIP EXPERIENCE — Sourced directly from Hedi_Choukeni_CV.pdf
 * Replace null URLs below only when real screenshots, GitHub repos, or live demos are ready.
 */
export const PROJECTS_DATA: ProjectsData = {
  items: [
    {
      id: 'recruitment-platform',
      numberLabel: 'PROJECT 01',
      title: 'Recruitment Platform',
      company: 'Poulina Group (Fondok Jdida)',
      projectType: 'Summer Internship | Web Development',
      isProfessionalExperience: true,
      year: 'Summer 2026',
      technologies: ['Web Development', 'Front-End Interface', 'Back-End Logic'],
      description:
        'Designed and developed a recruitment platform to centralize job postings, candidate applications, and hiring workflows within a professional company environment.',
      highlights: [
        'Designed and developed a centralized recruitment platform for job postings, candidate applications, and hiring workflows',
        'Built the interface and back-end logic enabling recruiters to publish openings and review and track applicants',
        'Worked on a real-world business project within Poulina Group (Fondok Jdida)',
      ],
      accentColor: '#0284c7',
      previewGradient: 'from-sky-500 via-blue-600 to-indigo-700',
      screenshotUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
    },
    {
      id: 'once',
      numberLabel: 'PROJECT 02',
      title: 'Once',
      projectType: 'Workflow Automation Desktop Application | Team Project',
      year: '2026 – Present',
      technologies: ['Python', 'PySide6', 'SQLite'],
      description:
        'Developing a Windows desktop application for building and running bounded, observable workflows through a deterministic execution engine.',
      highlights: [
        'Implemented versioned workflow saving and reopening, run history, and recorded execution evidence using SQLite persistence',
        'Structured the codebase in separated UI, controller, engine, and storage layers, with automated tests enforcing the architecture',
        'Applied an AI-assisted development workflow: planning, prompting, code review, testing, and documentation',
      ],
      accentColor: '#7c3aed',
      previewGradient: 'from-violet-500 via-purple-600 to-indigo-700',
      screenshotUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
    },
    {
      id: 'dineri',
      numberLabel: 'PROJECT 03',
      title: 'Dineri',
      projectType: 'Expense Tracking Application | Collaborative Project',
      year: '2026',
      technologies: ['Front-End Interface', 'Back-End Data Logic'],
      description:
        'Designed and developed a full expense tracking system enabling users to log, categorize, and review personal spending.',
      highlights: [
        'Built with a teammate, handling both front-end interface and back-end data logic',
        'Implemented data organization features that improved user awareness of spending habits',
      ],
      accentColor: '#059669',
      previewGradient: 'from-emerald-500 via-teal-600 to-cyan-700',
      screenshotUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
    },
    {
      id: 'chasing-game',
      numberLabel: 'PROJECT 04',
      title: 'Chasing Game',
      projectType: 'Personal Game Development Project',
      year: '2025',
      technologies: ['Unreal Engine 5', 'Blueprint Visual Scripting'],
      description:
        'Built a complete 3D game prototype using Unreal Engine 5 and Blueprint Visual Scripting.',
      highlights: [
        'Implemented player movement, collision detection, and interactive game mechanics',
        'Configured level layout and game loop, gaining end-to-end experience in game development workflow',
      ],
      accentColor: '#ea580c',
      previewGradient: 'from-amber-500 via-orange-500 to-rose-600',
      screenshotUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
    },
    {
      id: 'luca',
      numberLabel: 'PROJECT 05',
      title: 'Luca',
      projectType: 'Puzzle Mystery Game | Personal Project',
      year: '2026',
      technologies: ['Game Design', 'Gameplay Logic', 'Iterative Prototyping'],
      description:
        'Conceptualized and designed a puzzle-mystery game with layered mechanics and narrative structure.',
      highlights: [
        'Developed gameplay logic, puzzle sequences, and level flow focused on problem-solving engagement',
        'Strengthened skills in game design documentation and iterative prototyping',
      ],
      accentColor: '#db2777',
      previewGradient: 'from-fuchsia-500 via-pink-600 to-rose-700',
      screenshotUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
    },
  ],
};
