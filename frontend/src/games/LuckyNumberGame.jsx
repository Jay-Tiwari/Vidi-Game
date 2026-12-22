import { useState } from 'react';
import { Hash, Send } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

export default function LuckyNumberGame({ settings, onComplete, disabled }) {
  const maxGuesses = Number(settings?.win_threshold ?? 5);
  const [secret] = useState(() => Math.floor(Math.random() * 50) + 1);
  const [guess, setGuess] = useState('');
  const [attempts, setAttempts] = useState([]);
  const [finished, setFinished] = useState(false);

  const handleGuess = (e) => {
    e.preventDefault();
    if (finished || disabled) return;
    const num = parseInt(guess, 10);
    if (isNaN(num) || num < 1 || num > 50) return;

    const hint = num === secret ? 'CORRECT!' : num < secret ? 'HIGHER ↑' : 'LOWER ↓';
    const nextAttempts = [...attempts, { num, hint }];
    setAttempts(nextAttempts);
    setGuess('');

    if (num === secret) {
      setFinished(true);
      arcadeAudio.playWin();
      onComplete({
        won: true,
        scoreValue: nextAttempts.length,
        resultSummary: `Cracked secret number ${secret} in ${nextAttempts.length} guesses!`,
      });
    } else if (nextAttempts.length >= maxGuesses) {
      setFinished(true);
      arcadeAudio.playLose();
      onComplete({
        won: false,
        scoreValue: nextAttempts.length,
        resultSummary: `Out of guesses! The secret number was ${secret}.`,
      });
    } else {
      arcadeAudio.playClick();
    }
  };

  return (
    <div className="flex flex-col items-center py-6">
      <div className="mb-4 font-mono-arcade text-xs uppercase tracking-widest text-[#D94355] font-bold">
        Range: 1 – 50 &nbsp;|&nbsp; Guesses Left: {maxGuesses - attempts.length} / {maxGuesses}
      </div>

      <form onSubmit={handleGuess} className="flex gap-3 w-full max-w-sm mb-6">
        <div className="relative flex-1">
          <Hash className="w-4 h-4 text-[#4A2922]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="number"
            min="1"
            max="50"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            disabled={finished || disabled}
            placeholder="Enter 1 - 50"
            className="w-full pl-10 pr-4 py-3.5 rounded-full bg-[#FFF5E8] border-2 border-[#F5A6B8] text-[#4A2922] font-mono-arcade text-lg focus:outline-none focus:border-[#D94355]"
          />
        </div>
        <button
          type="submit"
          disabled={finished || disabled}
          className="px-6 py-3.5 rounded-full font-arcade font-bold bg-[#D94355] text-[#FFFCF7] shadow-[0_5px_0_#9b2634] active:translate-y-1 flex items-center gap-2 hover:brightness-105 cursor-pointer"
        >
          <Send className="w-4 h-4" /> TRY
        </button>
      </form>

      <div className="w-full max-w-sm space-y-2">
        {attempts.map((a, i) => (
          <div
            key={i}
            className="flex justify-between items-center px-4 py-2.5 rounded-2xl bg-[#FFF5E8] border border-[#F5A6B8]/60 text-sm"
          >
            <span className="font-mono-arcade font-bold text-[#4A2922]">Guess #{i + 1}: {a.num}</span>
            <span
              className={`font-arcade text-xs font-bold ${
                a.hint === 'CORRECT!' ? 'text-emerald-600' : 'text-[#D94355]'
              }`}
            >
              {a.hint}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
