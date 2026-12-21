import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

export default function StopAt10Game({ settings, onComplete, disabled }) {
  const tolerance = Number(settings?.win_threshold ?? 0.15);
  const [status, setStatus] = useState('idle'); // idle | running | finished
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);
  const rafRef = useRef(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const tick = () => {
    const now = performance.now();
    const sec = (now - startRef.current) / 1000;
    setElapsed(sec);
    if (sec >= 15) {
      handleStop(sec);
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleStart = () => {
    if (status !== 'idle' || disabled) return;
    arcadeAudio.playClick();
    submittedRef.current = false;
    startRef.current = performance.now();
    setStatus('running');
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleStop = (forcedSec = null) => {
    if (status !== 'running' || submittedRef.current) return;
    submittedRef.current = true;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const finalSec = forcedSec !== null ? forcedSec : (performance.now() - startRef.current) / 1000;
    const rounded = Number(finalSec.toFixed(2));
    setElapsed(rounded);
    setStatus('finished');

    const diff = Math.abs(rounded - 10.0);
    const won = diff <= tolerance;
    if (won) arcadeAudio.playWin();
    else arcadeAudio.playLose();

    onComplete({
      won,
      scoreValue: rounded,
      resultSummary: `Stopped at ${rounded.toFixed(2)}s (Target: 10.00s ± ${tolerance.toFixed(2)}s)`,
    });
  };

  return (
    <div className="flex flex-col items-center justify-center py-6">
      <div className="mb-4 text-xs font-mono-arcade uppercase tracking-widest text-[#00f0ff]">
        Target: 10.00s &nbsp;|&nbsp; Tolerance: ±{tolerance.toFixed(2)}s
      </div>

      <div className="w-full max-w-md rounded-2xl bg-black/70 border border-[#00f0ff]/40 neon-border-blue p-8 text-center mb-8">
        <div className="font-mono-arcade text-6xl sm:text-7xl font-black tracking-tight text-white">
          {elapsed.toFixed(2)}
          <span className="text-2xl text-[#00f0ff] ml-1">s</span>
        </div>
      </div>

      {status === 'idle' && (
        <button
          onClick={handleStart}
          disabled={disabled}
          className="px-10 py-4 rounded-2xl font-arcade font-black text-lg bg-gradient-to-r from-[#00f0ff] to-[#b026ff] text-black flex items-center gap-3 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" /> START TIMER
        </button>
      )}

      {status === 'running' && (
        <button
          onClick={() => handleStop(null)}
          className="px-12 py-5 rounded-2xl font-arcade font-black text-xl bg-[#ff2a55] text-white shadow-[0_0_30px_rgba(255,42,85,0.6)] hover:scale-105 active:scale-95 transition-transform flex items-center gap-3 cursor-pointer"
        >
          <Square className="w-5 h-5 fill-current" /> STOP AT 10!
        </button>
      )}

      {status === 'finished' && (
        <div className="text-sm font-arcade text-slate-400">Attempt recorded</div>
      )}
    </div>
  );
}
