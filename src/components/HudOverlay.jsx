import { Lock, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

function formatCountdown(totalSec) {
  const s = Math.max(0, Math.ceil(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// 3D-shaded golden crescent moon with craters matching image_f48ffb.jpg
function SleepingCrescentMoon() {
  return (
    <svg
      width="62"
      height="62"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_4px_14px_rgba(255,196,74,0.4)]"
    >
      <defs>
        <linearGradient id="moonGrad" x1="25" y1="12" x2="78" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff5a8" />
          <stop offset="52%" stopColor="#ffd260" />
          <stop offset="100%" stopColor="#f59e38" />
        </linearGradient>
        <radialGradient id="craterGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#df922e" />
          <stop offset="100%" stopColor="#f4b64c" />
        </radialGradient>
      </defs>

      <path
        d="M66.5 11.5C75.8 22.8 79.4 38.6 74.6 53.8C69.4 70.2 54.4 81.8 37.2 82.6C25.2 83.2 14.3 78.4 6.5 70.2C17.8 73.1 30.2 70.5 39.8 62.6C51.6 52.8 57.5 37.8 55.6 22.8C55.1 18.8 54.2 15.1 52.8 11.6C57.6 10.6 62.3 10.6 66.5 11.5Z"
        fill="url(#moonGrad)"
        stroke="#ffe99c"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="57" cy="54" r="9.5" fill="url(#craterGrad)" opacity="0.88" />
      <circle cx="35" cy="70" r="5.5" fill="url(#craterGrad)" opacity="0.82" />
      <circle cx="67.5" cy="31" r="4.6" fill="url(#craterGrad)" opacity="0.78" />
    </svg>
  );
}

export default function HudOverlay({
  mode, // 'setup' | 'playing' | 'sleeping'
  showTapHint,
  restRemainingSec = 0,
  onOpenGate,
  onCloseClick,
}) {
  return (
    <>
      {/* Top-Left Lock Menu Pill (ONLY visible while playing, hidden on sleep screen!) */}
      {mode === 'playing' && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            soundEngine.playUiClick();
            onOpenGate();
          }}
          className="fixed top-4 left-4 z-50 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#151234]/80 hover:bg-[#231e52]/90 backdrop-blur-md border border-white/15 text-white text-[12.5px] font-bold shadow-lg transition-all active:scale-95 cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5 text-[#f7d046]" strokeWidth={2.5} />
          <span>Menu</span>
        </button>
      )}

      {/* Top-Right Circular White X Button */}
      <button
        type="button"
        aria-label="Close or exit fullscreen"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => {
          soundEngine.playUiClick();
          onCloseClick();
        }}
        className="fixed top-4 right-4 z-50 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#181538] flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.4)] transition-transform active:scale-90 cursor-pointer"
      >
        <X className="w-4 h-4" strokeWidth={2.8} />
      </button>

      {/* Center Pulsing Orb + "Tap anywhere!" Hint before first tap */}
      {mode === 'playing' && showTapHint && (
        <div className="fixed inset-0 z-20 pointer-events-none flex flex-col items-center justify-center">
          <div
            className="w-14 h-14 rounded-full animate-tap-pulse shadow-[0_0_32px_rgba(255,140,80,0.85)]"
            style={{
              background:
                'radial-gradient(circle, #fff3a1 0%, #ff9f43 45%, #ff467e 85%, rgba(255,70,126,0) 100%)',
            }}
          />
          <p className="mt-3 font-display text-[26px] sm:text-[32px] font-bold text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.75)] tracking-wide">
            Tap anywhere!
          </p>
        </div>
      )}

      {/* Exact Compact "All done!" Card + Bottom-Right "Grown-ups" Button (image_f48ffb.jpg) */}
      {mode === 'sleeping' && (
        <>
          <div
            className="fixed inset-0 z-30 flex items-center justify-center p-4"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="w-full max-w-[400px] rounded-[26px] bg-[#16133e]/88 backdrop-blur-sm border border-white/10 shadow-[0_22px_55px_rgba(5,3,20,0.65)] px-7 py-8 flex flex-col items-center text-center">
              <SleepingCrescentMoon />

              <h2 className="mt-3.5 font-display text-[32px] sm:text-[36px] font-bold tracking-tight text-[#fffce0] leading-tight">
                All done!
              </h2>

              <p className="mt-2 text-[14.5px] sm:text-[15.5px] font-medium text-[#b9b5dc]">
                The fireworks are sleeping now.
              </p>

              {restRemainingSec > 0 && (
                <p className="mt-3 text-[16px] sm:text-[17px] font-semibold text-[#c9c5eb] tabular-nums">
                  Play again in {formatCountdown(restRemainingSec)}
                </p>
              )}
            </div>
          </div>

          {/* Bottom-Right Subtle "Grown-ups" Pill Button -> opens gate & ends rest timer */}
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => {
              soundEngine.playUiClick();
              onOpenGate();
            }}
            className="fixed bottom-4 right-4 z-50 px-3.5 py-1.5 rounded-full bg-[#1a183b]/65 hover:bg-[#282458]/90 border border-white/10 text-[#9c99bd] hover:text-white text-[12px] font-semibold backdrop-blur-sm transition-all active:scale-95 cursor-pointer"
          >
            Grown-ups
          </button>
        </>
      )}
    </>
  );
}