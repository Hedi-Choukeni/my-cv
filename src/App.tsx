import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from './store/gameStore';
import { disposeAllCachedTextures } from './utils/textures';
import { ExteriorScene } from './components/scenes/ExteriorScene';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { WelcomeScreen } from './components/ui/WelcomeScreen';
import { GameHUD } from './components/ui/GameHUD';
import { InteractionPrompt } from './components/ui/InteractionPrompt';
import { InformationPanel } from './components/ui/InformationPanel';
import { PortfolioMenu } from './components/ui/PortfolioMenu';
import { PortfolioOverview } from './components/ui/PortfolioOverview';
import { ControlsHelp } from './components/ui/ControlsHelp';
import { MobileControls } from './components/ui/MobileControls';
import { WebGLFallback } from './components/ui/WebGLFallback';

// Lazy-load BedroomScene so bedroom assets are only fetched when entering the house
const LazyBedroomScene = lazy(() =>
  import('./components/scenes/BedroomScene').then((mod) => ({
    default: mod.BedroomScene,
  }))
);

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function App() {
  const scene = useGameStore((s) => s.scene);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setIsTouchDevice = useGameStore((s) => s.setIsTouchDevice);

  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const [loadProgress, setLoadProgress] = useState(15);
  const [showLoader, setShowLoader] = useState(webglSupported);
  const [canvasReady, setCanvasReady] = useState(false);

  // Detect touch dynamically if user interacts via touch
  useEffect(() => {
    const onTouch = () => setIsTouchDevice(true);
    window.addEventListener('touchstart', onTouch, { once: true, passive: true });
    return () => window.removeEventListener('touchstart', onTouch);
  }, [setIsTouchDevice]);

  // Smooth startup progress bar until Canvas + Physics initialize
  useEffect(() => {
    if (!webglSupported) return;
    const tick = window.setInterval(() => {
      setLoadProgress((prev) => {
        if (canvasReady) {
          return Math.min(100, prev + 22);
        }
        return Math.min(88, prev + 9);
      });
    }, 90);

    return () => window.clearInterval(tick);
  }, [canvasReady, webglSupported]);

  useEffect(() => {
    if (loadProgress >= 100 && canvasReady) {
      const doneTimer = window.setTimeout(() => setShowLoader(false), 320);
      return () => window.clearTimeout(doneTimer);
    }
  }, [loadProgress, canvasReady]);

  // Dispose cached procedural textures on full app unmount
  useEffect(() => {
    return () => {
      disposeAllCachedTextures();
    };
  }, []);

  const dpr: [number, number] =
    graphicsQuality === 'high'
      ? [1, 2]
      : graphicsQuality === 'medium'
        ? [1, 1.5]
        : [1, 1];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#12151f] select-none">
      <LoadingScreen visible={showLoader} progress={loadProgress} />

      {webglSupported ? (
        <CanvasErrorBoundary fallback={<WebGLFallback />}>
          <Canvas
            shadows
            dpr={dpr}
            camera={{ fov: 46, near: 0.1, far: 140, position: [8, 5.8, 16] }}
            gl={{
              antialias: graphicsQuality !== 'low',
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 0.98,
            }}
            onCreated={() => {
              setCanvasReady(true);
            }}
          >
            {scene === 'exterior' ? (
              <ExteriorScene />
            ) : (
              <Suspense fallback={null}>
                <LazyBedroomScene />
              </Suspense>
            )}
          </Canvas>
        </CanvasErrorBoundary>
      ) : (
        <WebGLFallback />
      )}

      {/* UI Overlays */}
      <WelcomeScreen />
      <GameHUD />
      <InteractionPrompt />
      <MobileControls />
      <InformationPanel />
      <PortfolioMenu />
      <PortfolioOverview />
      <ControlsHelp />
    </div>
  );
}

export default App;
