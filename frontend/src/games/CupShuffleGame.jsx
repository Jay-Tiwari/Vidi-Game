import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

const CUP_COUNT = 5;

export default function CupShuffleGame({ onComplete, disabled }) {
  const [status, setStatus] = useState('idle'); // idle | revealing | shuffling | pick | finished
  const [positions, setPositions] = useState([0, 1, 2, 3, 4]);
  const [orbCup, setOrbCup] = useState(2);
  const [liftedCup, setLiftedCup] = useState(null);

  const startShuffle = async () => {
    if (disabled) return;
    arcadeAudio.playClick();
    const chosen = Math.floor(Math.random() * CUP_COUNT);
    setOrbCup(chosen);
    setLiftedCup(chosen);
    setPositions([0, 1, 2, 3, 4]);
    setStatus('revealing');

    await new Promise((r) => setTimeout(r, 950));
    setLiftedCup(null);
    setStatus('shuffling');

    let current = [0, 1, 2, 3, 4];
    const swaps = 14;
    for (let i = 0; i < swaps; i++) {
      await new Promise((r) => setTimeout(r, 235));
      const a = Math.floor(Math.random() * CUP_COUNT);
      let b = Math.floor(Math.random() * CUP_COUNT);
      while (b === a) b = Math.floor(Math.random() * CUP_COUNT);

      const next = [...current];
      const temp = next[a];
      next[a] = next[b];
      next[b] = temp;
      current = next;
      setPositions(next);
      arcadeAudio.playTone(320 + i * 25, 0.05, 'triangle', 0.05);
    }

    await new Promise((r) => setTimeout(r, 220));
    setStatus('pick');
  };

  const handlePick = (cupId) => {
    if (status !== 'pick') return;
    setLiftedCup(cupId);
    setStatus('finished');
    const won = cupId === orbCup;
    if (won) arcadeAudio.playWin();
    else {
      arcadeAudio.playLose();
      setTimeout(() => setLiftedCup(orbCup), 400);
    }

    setTimeout(() => {
      onComplete({
        won,
        scoreValue: won ? 1 : 0,
        resultSummary: won ? 'Found the hidden treat!' : 'Picked an empty cup!',
      });
    }, 800);
  };

  return (
    <div className="flex flex-col items-center py-6">
      <div className="mb-8 font-arcade text-sm tracking-wider text-[#D94355] font-bold">
        {status === 'idle' && 'WATCH THE TREAT, THEN TRACK THE CUP'}
        {status === 'revealing' && 'MEMORISE THIS CUP...'}
        {status === 'shuffling' && 'SHUFFLING FAST...'}
        {status === 'pick' && 'PICK THE CUP WITH THE TREAT!'}
        {status === 'finished' && 'REVEALING...'}
      </div>

      <div className="relative w-full max-w-xl h-44 flex items-center justify-center mb-8">
        {[0, 1, 2, 3, 4].map((cupId) => {
          const posIdx = positions[cupId];
          const xOffset = (posIdx - 2) * 86;
          const isLifted = liftedCup === cupId;
          const hasOrb = orbCup === cupId;

          return (
            <motion.div
              key={cupId}
              animate={{ x: xOffset }}
              transition={{ type: 'spring', stiffness: 340, damping: 25 }}
              className="absolute flex flex-col items-center"
            >
              {hasOrb && (status === 'revealing' || status === 'finished') && (
                <div className="absolute bottom-2 w-7 h-7 rounded-full bg-amber-300 shadow-[0_0_20px_#fcd34d] border-2 border-white" />
              )}

              <motion.button
                onClick={() => handlePick(cupId)}
                disabled={status !== 'pick'}
                animate={{ y: isLifted ? -46 : 0 }}
                transition={{ duration: 0.2 }}
                className={`relative z-10 w-16 h-22 rounded-t-3xl rounded-b-lg border-2 flex items-center justify-center transition-colors ${
                  status === 'pick'
                    ? 'bg-gradient-to-b from-pink-400 to-rose-700 border-amber-200 cursor-pointer hover:brightness-110'
                    : 'bg-gradient-to-b from-pink-400/80 to-rose-900 border-white/30'
                }`}
              />
            </motion.div>
          );
        })}
      </div>

      {status === 'idle' && (
        <button
          onClick={startShuffle}
          disabled={disabled}
          className="px-10 py-4 rounded-full font-arcade font-bold text-lg bg-[#D94355] text-[#FFFCF7] shadow-[0_6px_0_#9b2634] active:translate-y-1 flex items-center gap-3 hover:brightness-105 transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" /> START SHUFFLE
        </button>
      )}
    </div>
  );
}
