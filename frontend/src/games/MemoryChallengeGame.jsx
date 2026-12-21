import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

const PADS = [
  { id: 0, label: 'CYBER', color: 'bg-[#00f0ff]', freq: 330 },
  { id: 1, label: 'PLASMA', color: 'bg-[#b026ff]', freq: 440 },
  { id: 2, label: 'LASER', color: 'bg-[#ff2a55]', freq: 554.37 },
  { id: 3, label: 'VOLT', color: 'bg-emerald-400', freq: 659.25 },
];

export default function MemoryChallengeGame({ settings, onComplete, disabled }) {
  const targetRounds = Number(settings?.win_threshold ?? 5);

  const [status, setStatus] = useState('idle'); // idle | showing | input | finished
  const [sequence, setSequence] = useState([]);
  const [userIndex, setUserIndex] = useState(0);
  const [activePad, setActivePad] = useState(null);
  const [round, setRound] = useState(0);

  const playSequence = async (seq) => {
    setStatus('showing');
    for (let i = 0; i < seq.length; i++) {
      await new Promise((r) => setTimeout(r, 320));
      const padId = seq[i];
      setActivePad(padId);
      arcadeAudio.playTone(PADS[padId].freq, 0.22, 'sine', 0.1);
      await new Promise((r) => setTimeout(r, 360));
      setActivePad(null);
    }
    setUserIndex(0);
    setStatus('input');
  };

  const startGame = () => {
    if (disabled) return;
    arcadeAudio.playClick();
    const first = Math.floor(Math.random() * 4);
    const initialSeq = [first];
    setSequence(initialSeq);
    setRound(1);
    playSequence(initialSeq);
  };

  const handlePadClick = (padId) => {
    if (status !== 'input') return;
    setActivePad(padId);
    arcadeAudio.playTone(PADS[padId].freq, 0.15, 'sine', 0.1);
    setTimeout(() => setActivePad(null), 180);

    if (padId !== sequence[userIndex]) {
      setStatus('finished');
      arcadeAudio.playLose();
      onComplete({
        won: false,
        scoreValue: round - 1,
        resultSummary: `Wrong pad on round ${round} of ${targetRounds}`,
      });
      return;
    }

    const nextIdx = userIndex + 1;
    if (nextIdx === sequence.length) {
      if (sequence.length >= targetRounds) {
        setStatus('finished');
        arcadeAudio.playWin();
        onComplete({
          won: true,
          scoreValue: targetRounds,
          resultSummary: `Completed all ${targetRounds} memory rounds!`,
        });
      } else {
        const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
        setSequence(nextSeq);
        setRound(nextSeq.length);
        setTimeout(() => playSequence(nextSeq), 450);
      }
    } else {
      setUserIndex(nextIdx);
    }
  };

  return (
    <div className="flex flex-col items-center py-6">
      <div className="mb-6 font-mono-arcade text-sm text-slate-300">
        ROUND: <span className="text-[#00f0ff] font-bold text-lg">{round}</span> / {targetRounds}
        <span className="ml-4 text-xs uppercase tracking-widest text-[#b026ff]">
          {status === 'showing' ? 'WATCH SEQUENCE...' : status === 'input' ? 'YOUR TURN!' : ''}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-xs mb-8">
        {PADS.map((pad) => {
          const isLit = activePad === pad.id;
          return (
            <button
              key={pad.id}
              onClick={() => handlePadClick(pad.id)}
              disabled={status !== 'input'}
              className={`h-28 rounded-2xl border-2 transition-all font-arcade font-bold text-sm ${
                isLit
                  ? `${pad.color} text-black scale-95 shadow-[0_0_30px_rgba(255,255,255,0.7)] border-white`
                  : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
              }`}
            >
              {pad.label}
            </button>
          );
        })}
      </div>

      {status === 'idle' && (
        <button
          onClick={startGame}
          disabled={disabled}
          className="px-10 py-4 rounded-2xl font-arcade font-black text-lg bg-gradient-to-r from-[#00f0ff] to-[#b026ff] text-black flex items-center gap-3 hover:scale-105 transition-transform cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" /> START SEQUENCE
        </button>
      )}
    </div>
  );
}
