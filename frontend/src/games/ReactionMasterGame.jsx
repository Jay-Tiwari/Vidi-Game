import { useEffect, useRef, useState } from 'react';
import { Zap, Play } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

export default function ReactionMasterGame({ settings, onComplete, disabled }) {
  const maxMs = Number(settings?.win_threshold ?? 280);
  const [status, setStatus] = useState('idle'); // idle | waiting | ready | finished
  const [reactionMs, setReactionMs] = useState(null);
  const timeoutRef = useRef(null);
  const readyTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startTest = () => {
    if (disabled) return;
    arcadeAudio.playClick();
    setReactionMs(null);
    setStatus('waiting');
    const delay = 1500 + Math.random() * 2800;
    timeoutRef.current = setTimeout(() => {
      readyTimeRef.current = performance.now();
      setStatus('ready');
      arcadeAudio.playTone(900, 0.1, 'sine', 0.1);
    }, delay);
  };

  const handleZoneClick = () => {
    if (status === 'waiting') {
      clearTimeout(timeoutRef.current);
      setStatus('finished');
      arcadeAudio.playLose();
      onComplete({
        won: false,
        scoreValue: 0,
        resultSummary: 'Too early! You clicked before the signal.',
      });
      return;
    }

    if (status === 'ready') {
      const ms = Math.round(performance.now() - readyTimeRef.current);
      setReactionMs(ms);
      setStatus('finished');
      const won = ms <= maxMs;
      if (won) arcadeAudio.playWin();
      else arcadeAudio.playLose();

      onComplete({
        won,
        scoreValue: ms,
        resultSummary: `Reaction time: ${ms}ms (Target: ≤ ${maxMs}ms)`,
      });
    }
  };

  return (
    <div className="flex flex-col items-center py-6">
      <div className="mb-4 font-mono-arcade text-xs uppercase tracking-widest text-[#D94355] font-bold">
        Winning Threshold: ≤ {maxMs}ms
      </div>

      {status === 'idle' ? (
        <div className="w-full max-w-md h-56 rounded-3xl bg-[#FFF5E8] border-2 border-[#F5A6B8] flex flex-col items-center justify-center p-6 text-center">
          <Zap className="w-10 h-10 text-[#D9A45B] mb-3" />
          <p className="text-[#4A2922]/85 text-sm mb-6">
            Wait for the box to turn <span className="text-emerald-600 font-bold">SWEET MINT GREEN</span>, then tap it as fast as you can!
          </p>
          <button
            onClick={startTest}
            disabled={disabled}
            className="px-10 py-3.5 rounded-full font-arcade font-bold bg-[#D94355] text-[#FFFCF7] shadow-[0_5px_0_#9b2634] active:translate-y-1 flex items-center gap-2 hover:brightness-105 transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" /> START
          </button>
        </div>
      ) : (
        <button
          onClick={handleZoneClick}
          disabled={status === 'finished'}
          className={`w-full max-w-md h-56 rounded-3xl border-2 flex flex-col items-center justify-center transition-colors cursor-pointer ${
            status === 'waiting'
              ? 'bg-[#F5A6B8]/35 border-[#D94355] text-[#D94355]'
              : status === 'ready'
              ? 'bg-emerald-500 border-[#FFFCF7] text-white shadow-[0_10px_30px_rgba(16,185,129,0.45)]'
              : 'bg-[#FFF5E8] border-[#F5A6B8] text-[#4A2922]'
          }`}
        >
          {status === 'waiting' && (
            <span className="font-arcade text-2xl font-bold tracking-wider">WAIT FOR GREEN...</span>
          )}
          {status === 'ready' && (
            <span className="font-arcade text-3xl font-bold tracking-wider">TAP NOW!</span>
          )}
          {status === 'finished' && (
            <span className="font-mono-arcade text-3xl font-bold">
              {reactionMs !== null ? `${reactionMs} ms` : 'EARLY CLICK!'}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
