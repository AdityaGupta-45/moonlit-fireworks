import { useState, useEffect, useCallback, useRef } from 'react';
import FireworksCanvas from './scene/FireworksCanvas';
import SetupModal from './components/SetupModal';
import GrownUpsGate from './components/GrownUpsGate';
import HudOverlay from './components/HudOverlay';

const REST_STORAGE_KEY = 'shaadi_fireworks_rest_until';

function requestAppFullscreen() {
  const el = document.documentElement;
  if (document.fullscreenElement) return;
  if (el.requestFullscreen) {
    el.requestFullscreen().catch(() => {});
  } else if (el.webkitRequestFullscreen) {
    el.webkitRequestFullscreen();
  }
}

function exitAppFullscreen() {
  if (!document.fullscreenElement) return;
  if (document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  } else if (document.webkitExitFullscreen) {
    document.webkitExitFullscreen();
  }
}

export default function App() {
  const [sceneId, setSceneId] = useState('shaadi');
  const [playtimeMin, setPlaytimeMin] = useState(5);
  const [restMin, setRestMin] = useState(30);

  // 'setup' | 'playing' | 'sleeping'
  const [mode, setMode] = useState(() => {
    const savedRest = Number(localStorage.getItem(REST_STORAGE_KEY) || 0);
    return savedRest > Date.now() ? 'sleeping' : 'setup';
  });

  const [showTapHint, setShowTapHint] = useState(true);
  const [showGate, setShowGate] = useState(false);
  const [moonProgress, setMoonProgress] = useState(0);
  const [restRemainingSec, setRestRemainingSec] = useState(() => {
    const savedRest = Number(localStorage.getItem(REST_STORAGE_KEY) || 0);
    return savedRest > Date.now() ? (savedRest - Date.now()) / 1000 : 0;
  });

  const playStartRef = useRef(0);

  // Smooth Moon Timer while playing
  useEffect(() => {
    if (mode !== 'playing') return;

    const totalMs = playtimeMin * 60 * 1000;
    const tick = () => {
      const elapsed = Date.now() - playStartRef.current;
      const progress = Math.min(1, elapsed / totalMs);
      setMoonProgress(progress);

      if (progress >= 1) {
        if (restMin > 0) {
          const restUntil = Date.now() + restMin * 60 * 1000;
          localStorage.setItem(REST_STORAGE_KEY, String(restUntil));
          setRestRemainingSec(restMin * 60);
        } else {
          localStorage.removeItem(REST_STORAGE_KEY);
          setRestRemainingSec(0);
        }
        setMode('sleeping');
      }
    };

    const interval = setInterval(tick, 250);
    tick();
    return () => clearInterval(interval);
  }, [mode, playtimeMin, restMin]);

  // Countdown tick while sleeping (if rest timer active)
  useEffect(() => {
    if (mode !== 'sleeping') return;

    const interval = setInterval(() => {
      const savedRest = Number(localStorage.getItem(REST_STORAGE_KEY) || 0);
      if (savedRest > Date.now()) {
        setRestRemainingSec((savedRest - Date.now()) / 1000);
      } else {
        setRestRemainingSec(0);
        localStorage.removeItem(REST_STORAGE_KEY);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [mode]);

  const handleStart = useCallback(() => {
    localStorage.removeItem(REST_STORAGE_KEY);
    setRestRemainingSec(0);
    setMoonProgress(0);
    setShowTapHint(true);
    setShowGate(false);
    playStartRef.current = Date.now();
    setMode('playing');
    requestAppFullscreen();
  }, []);

  const handleFirstTap = useCallback(() => {
    setShowTapHint(false);
  }, []);

  const handleGateSuccess = useCallback(() => {
    setShowGate(false);
    localStorage.removeItem(REST_STORAGE_KEY);
    setRestRemainingSec(0);
    setMode('setup');
  }, []);

  const handleCloseClick = useCallback(() => {
    exitAppFullscreen();
    if (mode === 'playing') {
      // Open Grown-ups gate if child taps X while playing, or go straight to setup if already on setup
      setShowGate(true);
    } else if (mode === 'sleeping') {
      setShowGate(true);
    }
  }, [mode]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#181538]">
      {/* Live 3D Three.js Scene + Fireworks */}
      <FireworksCanvas
        sceneId={sceneId}
        mode={mode}
        moonProgress={moonProgress}
        muted={false}
        onFirstTap={handleFirstTap}
      />

      {/* Setup Card Modal */}
      {mode === 'setup' && (
        <SetupModal
          sceneId={sceneId}
          onSceneChange={setSceneId}
          playtimeMin={playtimeMin}
          onPlaytimeChange={setPlaytimeMin}
          restMin={restMin}
          onRestChange={setRestMin}
          onStart={handleStart}
        />
      )}

      {/* HUD Controls (Menu Pill, X Button, Tap Anywhere Hint, Sleep Card) */}
      <HudOverlay
        mode={mode}
        showTapHint={showTapHint}
        restRemainingSec={restRemainingSec}
        onOpenGate={() => setShowGate(true)}
        onCloseClick={handleCloseClick}
      />

      {/* Parental Math Gate */}
      {showGate && (
        <GrownUpsGate
          onSuccess={handleGateSuccess}
          onCancel={() => setShowGate(false)}
        />
      )}
    </main>
  );
}