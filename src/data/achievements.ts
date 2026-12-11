import type { AchievementsData } from '../types/portfolio';

/**
 * COMPLETED PROJECTS & LEARNING MILESTONES — Sourced strictly from Hedi_Choukeni_CV.pdf
 * Note: No external awards or certifications are fabricated.
 */
export const ACHIEVEMENTS_DATA: AchievementsData = {
  note: 'Verified experience, completed builds, and academic milestones from Hedi Choukeni’s CV (no fabricated awards or unverified certifications).',
  items: [
    {
      id: 'ms-poulina',
      title: 'Summer Web Development Internship — Poulina Group',
      context: 'Poulina Group (Fondok Jdida)',
      period: 'Summer 2026',
      category: 'Internship Experience',
      description:
        'Delivered a centralized recruitment platform with front-end UI and back-end applicant-tracking logic inside a real-world company environment.',
    },
    {
      id: 'ms-once',
      title: 'Once — Deterministic Workflow Engine & Layered Architecture',
      context: 'Python, PySide6, SQLite | Team Project',
      period: '2026 – Present',
      category: 'Project Milestone',
      description:
        'Built versioned workflow persistence, execution evidence logging, and automated tests enforcing clean UI, controller, engine, and storage boundaries.',
    },
    {
      id: 'ms-dineri',
      title: 'Dineri — Full-Stack Expense Tracking Collaboration',
      context: 'Built with a teammate',
      period: '2026',
      category: 'Project Milestone',
      description:
        'Designed and implemented front-end UI and back-end data organization features helping users log, categorize, and understand personal spending.',
    },
    {
      id: 'ms-chasing',
      title: 'Chasing Game — End-to-End Unreal Engine 5 Prototype',
      context: 'Unreal Engine 5 & Blueprint Visual Scripting',
      period: '2025',
      category: 'Project Milestone',
      description:
        'Completed an end-to-end 3D game prototype featuring player movement, collision detection, interactive mechanics, and configured level loop.',
    },
    {
      id: 'ms-luca',
      title: 'Luca — Puzzle Mystery Game Design & Prototyping',
      context: 'Game Design Documentation & Gameplay Logic',
      period: '2026',
      category: 'Project Milestone',
      description:
        'Designed layered puzzle sequences, narrative structure, and problem-solving level flow through iterative prototyping.',
    },
    {
      id: 'ms-must',
      title: "Bachelor's Degree in Software Engineering (3rd Year)",
      context: 'Must University',
      period: '2024 – 2027 (Expected)',
      category: 'Academic Progress',
      description:
        'Completing foundational coursework in programming fundamentals, algorithms, software design, and systems development.',
    },
  ],
};
