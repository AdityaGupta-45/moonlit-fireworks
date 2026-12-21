import { soundEngine } from '../audio/soundEngine';

const SCENES = [
  { id: 'shaadi', label: 'Shaadi' },
  { id: 'beach', label: 'Juhu Beach' },
  { id: 'marine', label: 'Marine Drive', emoji: '🌅' },
  { id: 'window', label: 'Our window' },
];

const PLAYTIMES = [
  { minutes: 3, label: '3 min' },
  { minutes: 5, label: '5 min' },
  { minutes: 10, label: '10 min' },
  { minutes: 15, label: '15 min' },
];

const REST_OPTIONS = [
  { minutes: 0, label: 'Off' },
  { minutes: 15, label: '15 min' },
  { minutes: 30, label: '30 min' },
  { minutes: 60, label: '1 hr' },
];

export default function SetupModal({
  sceneId,
  onSceneChange,
  playtimeMin,
  onPlaytimeChange,
  restMin,
  onRestChange,
  onStart,
}) {
  const pillBase =
    'px-4 py-2 rounded-full text-[13px] sm:text-sm font-bold transition-all duration-150 cursor-pointer active:scale-95';
  const pillActive =
    'bg-[#f7d046] text-[#171336] shadow-[0_0_16px_rgba(247,208,70,0.35)]';
  const pillIdle =
    'bg-[#2b265c] text-[#ecebff] hover:bg-[#373174]';

  const handleSelect = (fn, val) => {
    soundEngine.playUiClick();
    fn(val);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-none">
      <div
        className="pointer-events-auto w-full max-w-[425px] rounded-[28px] bg-[#141134]/94 backdrop-blur-md border border-white/10 shadow-[0_24px_60px_rgba(5,3,20,0.72)] px-6 sm:px-8 py-7 sm:py-8 text-center"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-tight text-white leading-tight">
          Fireworks
        </h1>
        <p className="mt-1.5 text-[13.5px] text-[#b4b0d6] font-medium">
          Set this up, then hand over the phone.
        </p>

        {/* Scene Selector */}
        <div className="mt-6">
          <p className="text-[14px] font-bold text-white mb-2.5">
            Where are we watching?
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SCENES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(onSceneChange, item.id)}
                className={`${pillBase} ${
                  sceneId === item.id ? pillActive : pillIdle
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Playtime Selector */}
        <div className="mt-5">
          <p className="text-[14px] font-bold text-white mb-2.5">Playtime</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {PLAYTIMES.map((item) => (
              <button
                key={item.minutes}
                type="button"
                onClick={() => handleSelect(onPlaytimeChange, item.minutes)}
                className={`${pillBase} ${
                  playtimeMin === item.minutes ? pillActive : pillIdle
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Rest Timer Selector */}
        <div className="mt-5">
          <p className="text-[14px] font-bold text-white mb-2.5">
            Rest before playing again
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {REST_OPTIONS.map((item) => (
              <button
                key={item.minutes}
                type="button"
                onClick={() => handleSelect(onRestChange, item.minutes)}
                className={`${pillBase} ${
                  restMin === item.minutes ? pillActive : pillIdle
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hot-pink Start Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            onStart();
          }}
          className="mt-7 w-full py-3.5 rounded-[16px] bg-[#ff467e] hover:bg-[#ff5a8d] active:scale-[0.98] text-white font-display text-[18px] font-bold tracking-wide shadow-[0_10px_28px_rgba(255,70,126,0.42)] transition-all cursor-pointer"
        >
          Start
        </button>

        <p className="mt-4 text-[11.5px] text-[#9b96be] leading-snug">
          The moon slides as time runs out. When it sets, fireworks go to sleep.
        </p>
      </div>
    </div>
  );
}