import { useState } from 'react';
import { Play } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

const PADS = [
  { id: 0, base: 'bg-rose-500/75 border-rose-300/50', lit: 'bg-rose-400 shadow-[0_0_28px_#fb7185] border-white', freq: 261.63 },
  { id: 1, base: 'bg-amber-400/75 border-amber-200/50', lit: 'bg-amber-300 shadow-[0_0_28px_#fcd34d] border-white', freq: 293.66 },
  { id: 2, base: 'bg-emerald-500/75 border-emerald-300/50', lit: 'bg-emerald-400 shadow-[0_0_28px_#34d399] border-white', freq: 329.63 },
  { id: 3, base: 'bg-sky-500/75 border-sky-300/50', lit: 'bg-sky-400 shadow-[0_0_28px_#38bdf8] border-white', freq: 349.23 },
  { id: 4, base: 'bg-violet-500/75 border-violet-300/50', lit: 'bg-violet-400 shadow-[0_0_28px_#a78bfa] border-white', freq: 392.0 },
  { id: 5, base: 'bg-pink-500/75 border-pink-300/50', lit: 'bg-pink-400 shadow-[0_0_28px_#f472b6] border-white', freq: 440.0 },
  { id: 6, base: 'bg-teal-500/75 border-teal-300/50', lit: 'bg-teal-400 shadow-[0_0_28px_#2dd4bf] border-white', freq: 493.88 },
  { id: 7, base: 'bg-orange-500/75 border-orange-300/50', lit: 'bg-orange-400 shadow-[0_0_28px_#fb923c] border-white', freq: 523.25 },
  { id: 8, base: 'bg-indigo-500/75 border-indigo-300/50', lit: 'bg-indigo-400 shadow-[0_0_28px_#818cf8] border-white', freq: 587.33 },
  { id: 9, base: 'bg-lime-500/75 border-lime-300/50', lit: 'bg-lime-400 shadow-[0_0_28px_#a3e635] border-white', freq: 659.25 },
];

const ROUND_LENGTHS = [4, 6, 8, 10, 12];

function generateFreshSequence(length) {
  return Array.from({ length }, () => Math.floor(Math.random() * PADS.length));
}

export default function MemoryChallengeGame({ onComplete, disabled }) {
  const totalRounds = ROUND_LENGTHS.length;

  const [status, setStatus] = useState('idle'); // idle | showing | input | finished
  const [sequence, setSequence] = useState([]);
  const [userIndex, setUserIndex] = useState(0);
  const [activePad, setActivePad] = useState(null);
  const [round, setRound] = useState(0);

  const playSequence = async (seq) => {
    setStatus('showing');
    for (let i = 0; i < seq.length; i++) {
      await new Promise((r) => setTimeout(r, 150));
      const padId = seq[i];
      setActivePad(padId);
      arcadeAudio.playTone(PADS[padId].freq, 0.14, 'sine', 0.1);
      await new Promise((r) => setTimeout(r, 190));
      setActivePad(null);
    }
    setUserIndex(0);
    setStatus('input');
  };

  const startGame = () => {
    if (disabled) return;
    arcadeAudio.playClick();
    const initialSeq = generateFreshSequence(ROUND_LENGTHS[0]);
    setSequence(initialSeq);
    setRound(1);
    playSequence(initialSeq);
  };

  const handlePadClick = (padId) => {
    if (status !== 'input') return;
    setActivePad(padId);
    arcadeAudio.playTone(PADS[padId].freq, 0.12, 'sine', 0.1);
    setTimeout(() => setActivePad(null), 140);

    if (padId !== sequence[userIndex]) {
      setStatus('finished');
      arcadeAudio.playLose();
      onComplete({
        won: false,
        scoreValue: round - 1,
        resultSummary: `Wrong colour on round ${round} of ${totalRounds} (sequence length ${sequence.length})`,
      });
      return;
    }

    const nextIdx = userIndex + 1;
    if (nextIdx === sequence.length) {
      if (round >= totalRounds) {
        setStatus('finished');
        arcadeAudio.playWin();
        onComplete({
          won: true,
          scoreValue: totalRounds,
          resultSummary: `Conquered all ${totalRounds} extreme memory rounds (up to ${ROUND_LENGTHS[totalRounds - 1]} colours)!`,
        });
      } else {
        const nextRound = round + 1;
        const nextSeq = generateFreshSequence(ROUND_LENGTHS[nextRound - 1]);
        setSequence(nextSeq);
        setRound(nextRound);
        setTimeout(() => playSequence(nextSeq), 420);
      }
    } else {
      setUserIndex(nextIdx);
    }
  };

  return (
    <div className="flex flex-col items-center py-6">
      <div className="mb-6 font-mono-arcade text-sm text-[#4A2922] text-center">
        ROUND: <span className="text-[#D94355] font-bold text-lg">{round}</span> / {totalRounds}
        {sequence.length > 0 && (
          <span className="ml-3 text-xs text-[#4A2922]/75">
            ({sequence.length} colours)
          </span>
        )}
        <span className="ml-4 text-xs uppercase tracking-widest text-[#D9A45B] font-bold">
          {status === 'showing' ? 'WATCH FAST...' : status === 'input' ? 'YOUR TURN!' : ''}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-3 w-full max-w-md mb-8">
        {PADS.map((pad) => {
          const isLit = activePad === pad.id;
          return (
            <button
              key={pad.id}
              onClick={() => handlePadClick(pad.id)}
              disabled={status !== 'input'}
              aria-label={`Color pad ${pad.id + 1}`}
              className={`h-20 sm:h-24 rounded-2xl border-2 transition-all cursor-pointer ${
                isLit
                  ? `${pad.lit} scale-95`
                  : `${pad.base} hover:brightness-110`
              }`}
            />
          );
        })}
      </div>

      {status === 'idle' && (
        <button
          onClick={startGame}
          disabled={disabled}
          className="px-10 py-4 rounded-full font-arcade font-bold text-lg bg-[#D94355] text-[#FFFCF7] shadow-[0_6px_0_#9b2634] active:translate-y-1 flex items-center gap-3 hover:brightness-105 transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" /> START SWEET MEMORY
        </button>
      )}
    </div>
  );
}
