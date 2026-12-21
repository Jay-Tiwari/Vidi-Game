import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

export default function CupShuffleGame({ settings, onComplete, disabled }) {
  const [status, setStatus] = useState('idle'); // idle | revealing | shuffling | pick | finished
  // slots[cupId] = visual position index (0, 1, 2)
  const [positions, setPositions] = useState([0, 1, 2]);
  const [orbCup, setOrbCup] = useState(1);
  const [liftedCup, setLiftedCup] = useState(null);

  const startShuffle = async () => {
    if (disabled) return;
    arcadeAudio.playClick();
    const chosen = Math.floor(Math.random() * 3);
    setOrbCup(chosen);
    setLiftedCup(chosen);
    setPositions([0, 1, 2]);
    setStatus('revealing');

    await new Promise((r) => setTimeout(r, 1100));
    setLiftedCup(null);
    setStatus('shuffling');

    let current = [0, 1, 2];
    const swaps = 7;
    for (let i = 0; i < swaps; i++) {
      await new Promise((r) => setTimeout(r, 340));
      const a = Math.floor(Math.random() * 3);
      let b = Math.floor(Math.random() * 3);
      while (b === a) b = Math.floor(Math.random() * 3);

      const next = [...current];
      const temp = next[a];
      next[a] = next[b];
      next[b] = temp;
      current = next;
      setPositions(next);
      arcadeAudio.playTone(300 + i * 35, 0.06, 'triangle', 0.05);
    }

    await new Promise((r) => setTimeout(r, 380));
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
      setTimeout(() => setLiftedCup(orbCup), 450);
    }

    setTimeout(() => {
      onComplete({
        won,
        scoreValue: won ? 1 : 0,
        resultSummary: won ? 'Tracked the neon orb!' : 'Picked an empty cup!',
      });
    }, 800);
  };

  return (
    <div className="flex flex-col items-center py-6">
      <div className="mb-8 font-arcade text-sm tracking-wider text-[#00f0ff]">
        {status === 'idle' && 'WATCH THE ORB, THEN TRACK THE CUP'}
        {status === 'revealing' && 'MEMORISE THIS CUP...'}
        {status === 'shuffling' && 'SHUFFLING...'}
        {status === 'pick' && 'PICK THE CUP WITH THE ORB!'}
        {status === 'finished' && 'REVEALING...'}
      </div>

      <div className="relative w-full max-w-md h-44 flex items-center justify-center mb-8">
        {[0, 1, 2].map((cupId) => {
          const posIdx = positions[cupId];
          const xOffset = (posIdx - 1) * 115;
          const isLifted = liftedCup === cupId;
          const hasOrb = orbCup === cupId;

          return (
            <motion.div
              key={cupId}
              animate={{ x: xOffset }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="absolute flex flex-col items-center"
            >
              {hasOrb && (status === 'revealing' || status === 'finished') && (
                <div className="absolute bottom-2 w-7 h-7 rounded-full bg-[#00f0ff] shadow-[0_0_20px_#00f0ff] border-2 border-white" />
              )}

              <motion.button
                onClick={() => handlePick(cupId)}
                disabled={status !== 'pick'}
                animate={{ y: isLifted ? -46 : 0 }}
                transition={{ duration: 0.25 }}
                className={`relative z-10 w-20 h-24 rounded-t-3xl rounded-b-lg border-2 flex items-center justify-center transition-colors ${
                  status === 'pick'
                    ? 'bg-gradient-to-b from-[#b026ff] to-[#4c1d95] border-[#00f0ff] cursor-pointer hover:brightness-110'
                    : 'bg-gradient-to-b from-[#b026ff]/80 to-[#3b0764] border-white/30'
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
          className="px-10 py-4 rounded-2xl font-arcade font-black text-lg bg-gradient-to-r from-[#00f0ff] to-[#b026ff] text-black flex items-center gap-3 hover:scale-105 transition-transform cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" /> START SHUFFLE
        </button>
      )}
    </div>
  );
}
