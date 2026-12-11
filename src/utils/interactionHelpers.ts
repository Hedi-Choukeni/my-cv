import type { PortfolioPanelId } from '../types/portfolio';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from './soundEngine';

export function triggerPortfolioInteraction(id: PortfolioPanelId): void {
  soundEngine.playInteract();
  useGameStore.getState().openPanel(id);
}
