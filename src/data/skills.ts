import type { GameDevSkillsData, SoftwareSkillsData } from '../types/portfolio';

/**
 * CENTRALIZED TECHNICAL SKILLS — Sourced directly from Hedi_Choukeni_CV.pdf
 * Note: No fabricated proficiency percentages are included.
 */
export const SOFTWARE_SKILLS_DATA: SoftwareSkillsData = {
  headline: 'SOFTWARE ENGINEERING',
  summary:
    'Core programming languages, web fundamentals, and software engineering practices from my academic coursework and hands-on projects.',
  languages: ['C', 'Python', 'Java', 'HTML', 'CSS', 'JavaScript'],
  webDevelopment: [
    'Front-end development fundamentals',
    'Back-end development fundamentals',
    'UI/UX awareness',
  ],
  toolsAndPractices: [
    'Git & version control',
    'Problem-solving',
    'Debugging',
  ],
  desktopAndStorageExposure: [
    'PySide6 (Desktop UI — Once)',
    'SQLite Persistence',
    'Layered Architecture (UI, Controller, Engine, Storage)',
    'Automated Testing & AI-Assisted Development Workflow',
  ],
};

export const GAME_DEV_SKILLS_DATA: GameDevSkillsData = {
  headline: 'GAME DEVELOPMENT',
  engineLabel: 'Unreal Engine 5 — Intermediate',
  summary:
    'Building 3D game prototypes and puzzle-mystery experiences with a focus on responsive player movement, interactive mechanics, and structured level flow.',
  capabilities: [
    'Unreal Engine 5 — Intermediate',
    'Blueprint Visual Scripting',
    'Player movement',
    'Collision detection',
    'Interactive game mechanics',
    'Level design and gameplay prototyping',
  ],
  featuredGames: [
    {
      title: 'Chasing Game',
      engineOrGenre: 'Unreal Engine 5 | Personal Project',
      year: '2025',
      description:
        'Built a complete 3D game prototype using Unreal Engine 5 and Blueprint Visual Scripting.',
      highlights: [
        'Player movement',
        'Collision detection',
        'Interactive game mechanics',
        'Level layout and game loop configuration',
      ],
    },
    {
      title: 'Luca',
      engineOrGenre: 'Puzzle Mystery Game | Personal Project',
      year: '2026',
      description:
        'Conceptualized and designed a puzzle-mystery game with layered mechanics and narrative structure.',
      highlights: [
        'Gameplay logic & puzzle sequences',
        'Level flow focused on problem-solving engagement',
        'Game design documentation & iterative prototyping',
      ],
    },
  ],
};
