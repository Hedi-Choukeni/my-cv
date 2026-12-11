export type SceneMode = 'exterior' | 'bedroom';

export type GamePhase =
  | 'welcome'
  | 'intro_cinematic'
  | 'exploring'
  | 'door_entering'
  | 'transitioning'
  | 'panel_open';

export type PortfolioPanelId =
  | 'software_engineering'
  | 'game_development'
  | 'education'
  | 'projects'
  | 'achievements'
  | 'contact'
  | 'about'
  | 'posters';

export type InteractableId = PortfolioPanelId | 'front_door' | 'bedroom_door';

export interface InteractableInfo {
  id: InteractableId;
  title: string;
  prompt: string;
  subtitle?: string;
  position: [number, number, number];
}

export interface LanguageProficiency {
  language: string;
  level: string;
}

export interface ProfileData {
  developerName: string;
  firstName: string;
  roleTitle: string;
  worldTitle: string;
  welcomeSubtitle: string;
  welcomeIntro: string;
  professionalSummary: string;
  notebookIntro: string;
  location: string;
  cvPdfPath: string;
  cvFileName: string;
  languages: LanguageProficiency[];
  strengths: string[];
  interests: string[];
  currentDirection: string;
}

export interface SoftwareSkillsData {
  headline: string;
  summary: string;
  languages: string[];
  webDevelopment: string[];
  toolsAndPractices: string[];
  desktopAndStorageExposure: string[];
}

export interface GameProjectSummary {
  title: string;
  engineOrGenre: string;
  year: string;
  description: string;
  highlights: string[];
}

export interface GameDevSkillsData {
  headline: string;
  engineLabel: string;
  summary: string;
  capabilities: string[];
  featuredGames: GameProjectSummary[];
}

export interface EducationEntry {
  institution: string;
  degree: string;
  period: string;
  location: string;
  summary: string;
  coursework: string[];
  activeNote: string;
}

export interface EducationData {
  degrees: EducationEntry[];
}

export interface ProjectItem {
  id: string;
  numberLabel: string;
  title: string;
  company?: string;
  projectType: string;
  isProfessionalExperience?: boolean;
  year: string;
  technologies: string[];
  description: string;
  highlights: string[];
  accentColor: string;
  previewGradient: string;
  screenshotUrl: string | null;
  githubUrl: string | null;
  liveDemoUrl: string | null;
}

export interface ProjectsData {
  items: ProjectItem[];
}

export interface MilestoneItem {
  id: string;
  title: string;
  context: string;
  period: string;
  category: 'Internship Experience' | 'Project Milestone' | 'Academic Progress';
  description: string;
}

export interface AchievementsData {
  note: string;
  items: MilestoneItem[];
}

export interface SocialLink {
  label: string;
  handle: string;
  url: string | null;
  platform: 'github' | 'linkedin' | 'website';
}

export interface ContactData {
  emails: string[];
  phones: string[];
  location: string;
  availability: string;
  socials: SocialLink[];
}

export interface PosterItem {
  id: string;
  title: string;
  theme: string;
  subtitle: string;
  story: string;
  tags: string[];
  accentColor: string;
}

export interface PostersData {
  items: PosterItem[];
}
