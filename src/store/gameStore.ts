import { create } from 'zustand';
import type {
  GamePhase,
  InteractableInfo,
  PortfolioPanelId,
  SceneMode,
} from '../types/portfolio';

export const ALL_PORTFOLIO_PANELS: PortfolioPanelId[] = [
  'software_engineering',
  'game_development',
  'education',
  'projects',
  'achievements',
  'contact',
  'about',
  'posters',
];

export type GraphicsQuality = 'low' | 'medium' | 'high';

interface GameStoreState {
  scene: SceneMode;
  phase: GamePhase;
  activePanel: PortfolioPanelId | null;
  nearbyInteractable: InteractableInfo | null;
  discoveredObjects: PortfolioPanelId[];
  hasShownCompletion: boolean;
  showCompletionBanner: boolean;
  soundEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  showControlsHelp: boolean;
  showPortfolioMenu: boolean;
  showPortfolioOverview: boolean;
  doorOpen: boolean;
  bedroomReady: boolean;
  transitionLabel: string;
  guidedTarget: [number, number, number] | null;
  isTouchDevice: boolean;
  interactPulseTick: number;

  // Actions
  startAdventure: () => void;
  finishIntroCinematic: () => void;
  setNearbyInteractable: (info: InteractableInfo | null) => void;
  triggerDoorTransition: (targetScene: SceneMode) => void;
  completeSceneSwitch: (targetScene: SceneMode) => void;
  setBedroomReady: (ready: boolean) => void;
  openPanel: (panel: PortfolioPanelId) => void;
  closePanel: () => void;
  dismissCompletionBanner: () => void;
  toggleSound: () => void;
  setGraphicsQuality: (q: GraphicsQuality) => void;
  setShowControlsHelp: (show: boolean) => void;
  setShowPortfolioMenu: (show: boolean) => void;
  setShowPortfolioOverview: (show: boolean) => void;
  setDoorOpen: (open: boolean) => void;
  setGuidedTarget: (pos: [number, number, number] | null) => void;
  setIsTouchDevice: (isTouch: boolean) => void;
  pulseInteractAnim: () => void;
}

const detectInitialTouch = (): boolean => {
  if (typeof window === 'undefined') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

const detectInitialQuality = (): GraphicsQuality => {
  if (typeof window === 'undefined') return 'high';
  const isSmall = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 8;
  if (isSmall || cores <= 2 || mem <= 2) return 'low';
  if (window.innerWidth < 1100 || cores <= 6 || mem <= 4) return 'medium';
  return 'high';
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  scene: 'exterior',
  phase: 'welcome',
  activePanel: null,
  nearbyInteractable: null,
  discoveredObjects: [],
  hasShownCompletion: false,
  showCompletionBanner: false,
  soundEnabled: false,
  graphicsQuality: detectInitialQuality(),
  showControlsHelp: false,
  showPortfolioMenu: false,
  showPortfolioOverview: false,
  doorOpen: false,
  bedroomReady: false,
  transitionLabel: '',
  guidedTarget: null,
  isTouchDevice: detectInitialTouch(),
  interactPulseTick: 0,

  startAdventure: () => {
    set({
      phase: 'intro_cinematic',
      showControlsHelp: false,
      showPortfolioMenu: false,
    });
  },

  finishIntroCinematic: () => {
    const current = get().phase;
    if (current === 'intro_cinematic') {
      set({ phase: 'exploring' });
    }
  },

  setNearbyInteractable: (info) => {
    const prev = get().nearbyInteractable;
    if (prev?.id === info?.id && prev?.prompt === info?.prompt) return;
    set({ nearbyInteractable: info });
  },

  triggerDoorTransition: (targetScene) => {
    set({
      phase: 'door_entering',
      doorOpen: true,
      nearbyInteractable: null,
      guidedTarget: null,
      transitionLabel:
        targetScene === 'bedroom'
          ? 'Stepping inside the Developer Bedroom...'
          : 'Stepping back out into the Garden...',
    });
  },

  completeSceneSwitch: (targetScene) => {
    set({
      scene: targetScene,
      phase: 'exploring',
      doorOpen: false,
      nearbyInteractable: null,
      guidedTarget: null,
      transitionLabel: '',
    });
  },

  setBedroomReady: (ready) => set({ bedroomReady: ready }),

  openPanel: (panel) => {
    const prevDiscovered = get().discoveredObjects;
    const isNew = !prevDiscovered.includes(panel);
    const updated = isNew ? [...prevDiscovered, panel] : prevDiscovered;
    const allFound = updated.length >= ALL_PORTFOLIO_PANELS.length;
    const shouldShowCompletion = allFound && !get().hasShownCompletion;

    set({
      activePanel: panel,
      phase: 'panel_open',
      showPortfolioMenu: false,
      showControlsHelp: false,
      guidedTarget: null,
      discoveredObjects: updated,
      hasShownCompletion: get().hasShownCompletion || shouldShowCompletion,
      showCompletionBanner: shouldShowCompletion ? true : get().showCompletionBanner,
      interactPulseTick: get().interactPulseTick + 1,
    });
  },

  closePanel: () => {
    set({
      activePanel: null,
      phase: 'exploring',
    });
  },

  dismissCompletionBanner: () => set({ showCompletionBanner: false }),

  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

  setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),

  setShowControlsHelp: (showControlsHelp) =>
    set((s) => ({
      showControlsHelp,
      showPortfolioMenu: showControlsHelp ? false : s.showPortfolioMenu,
      showPortfolioOverview: showControlsHelp ? false : s.showPortfolioOverview,
    })),

  setShowPortfolioMenu: (showPortfolioMenu) =>
    set((s) => ({
      showPortfolioMenu,
      showControlsHelp: showPortfolioMenu ? false : s.showControlsHelp,
      showPortfolioOverview: showPortfolioMenu ? false : s.showPortfolioOverview,
    })),

  setShowPortfolioOverview: (showPortfolioOverview) =>
    set((s) => ({
      showPortfolioOverview,
      showPortfolioMenu: showPortfolioOverview ? false : s.showPortfolioMenu,
      showControlsHelp: showPortfolioOverview ? false : s.showControlsHelp,
    })),

  setDoorOpen: (doorOpen) => set({ doorOpen }),

  setGuidedTarget: (guidedTarget) => set({ guidedTarget }),

  setIsTouchDevice: (isTouchDevice) => set({ isTouchDevice }),

  pulseInteractAnim: () =>
    set((s) => ({ interactPulseTick: s.interactPulseTick + 1 })),
}));
