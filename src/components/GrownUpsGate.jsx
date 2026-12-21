import { useState, useCallback } from 'react';
import { soundEngine } from '../audio/soundEngine';

function generateQuestion() {
  const a = 4 + Math.floor(Math.random() * 6); // 4..9
  const b = 5 + Math.floor(Math.random() * 5); // 5..9
  const answer = a + b;

  const opts = new Set([answer]);
  while (opts.size < 4) {
    const offset = Math.floor(Math.random() * 7) - 3; // -3..+3
    const candidate = answer + offset;
    if (candidate > 2 && candidate !== answer) {
      opts.add(candidate);
    }
  }

  // Shuffle options
  const shuffled = Array.from(opts).sort(() => Math.random() - 0.5);
  return { a, b, answer, options: shuffled };
}

export default function GrownUpsGate({ onSuccess, onCancel }) {
  const [question, setQuestion] = useState(() => generateQuestion());
  const [wrongFlash, setWrongFlash] = useState(false);

  const handleChoice = useCallback(
    (value) => {
      soundEngine.playUiClick();
      if (value === question.answer) {
        onSuccess();
      } else {
        setWrongFlash(true);
        setTimeout(() => {
          setWrongFlash(false);
          setQuestion(generateQuestion());
        }, 380);
      }
    },
    [question.answer, onSuccess]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/35 backdrop-blur-[2px]"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div
        className={`w-full max-w-[360px] rounded-[26px] bg-[#141134]/95 border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.75)] px-7 py-7 text-center transition-transform duration-150 ${
          wrongFlash ? 'scale-95 ring-2 ring-[#ff467e]' : 'scale-100'
        }`}
      >
        <h2 className="font-display text-[22px] font-bold text-white">
          Grown-ups only
        </h2>
        <p className="mt-2 text-[15px] text-[#c7c3e6] font-semibold">
          What is {question.a} + {question.b}?
        </p>

        {/* 4 Answer Pills */}
        <div className="mt-5 grid grid-cols-4 gap-2.5">
          {question.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleChoice(opt)}
              className="py-2.5 rounded-[14px] bg-[#2b265c] hover:bg-[#3a347a] active:scale-95 text-white font-display text-[17px] font-bold transition-all cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Cancel Pill */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            onCancel();
          }}
          className="mt-5 px-6 py-2 rounded-full bg-[#2b265c] hover:bg-[#3a347a] active:scale-95 text-[#e6e4fa] text-[13.5px] font-bold transition-all cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}