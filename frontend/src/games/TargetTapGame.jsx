import { useEffect, useRef, useState } from 'react';
import { Crosshair, Play } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

export default function TargetTapGame({ settings, onComplete, disabled }) {
  const duration = Number(settings?.duration_seconds ?? 25);
  const targetHits = Number(settings?.win_threshold ?? 8);

  const [status, setStatus] = useState('idle'); // idle | playing | finished
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [pos, setPos] = useState(50); // 0 to 100%
  const [feedback, setFeedback] = useState('');

  const posRef = useRef(50);
  const dirRef = useRef(1);
  const scoreRef = useRef(0);
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishGame(scoreRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);

  const animate = (timestamp) => {
    if (!lastTimeRef.current) lastTimeRef.current = timestamp;
    const dt = (timestamp - lastTimeRef.current) / 1000;
    lastTimeRef.current = timestamp;

    // Speed increases as score increases
    const speed = 75 + scoreRef.current * 10;
    let next = posRef.current + dirRef.current * speed * dt;
    if (next >= 94) {
      next = 94;
      dirRef.current = -1;
    } else if (next <= 6) {
      next = 6;
      dirRef.current = 1;
    }
    posRef.current = next;
    setPos(next);
    rafRef.current = requestAnimationFrame(animate);
  };

  const startGame = () => {
    if (disabled) return;
    arcadeAudio.playClick();
    scoreRef.current = 0;
    finishedRef.current = false;
    setScore(0);
    setTimeLeft(duration);
    setFeedback('');
    setStatus('playing');
    lastTimeRef.current = 0;
    rafRef.current = requestAnimationFrame(animate);
  };

  const finishGame = (finalScore) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setStatus('finished');
    const won = finalScore >= targetHits;
    if (won) arcadeAudio.playWin();
    else arcadeAudio.playLose();

    onComplete({
      won,
      scoreValue: finalScore,
      resultSummary: `Scored ${finalScore} / ${targetHits} zone hits in ${duration}s`,
    });
  };

  const handleTap = () => {
    if (status !== 'playing') return;
    // Target zone is 38% to 62%
    const inZone = posRef.current >= 38 && posRef.current <= 62;
    if (inZone) {
      arcadeAudio.playHit();
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setFeedback('HIT! +1');
      if (scoreRef.current >= targetHits) {
        finishGame(scoreRef.current);
      }
    } else {
      arcadeAudio.playMiss();
      setFeedback('MISS!');
    }
  };

  return (
    <div className="flex flex-col items-center py-6">
      <div className="w-full max-w-lg flex justify-between items-center mb-6 px-2 text-[#4A2922]">
        <div className="font-mono-arcade text-sm font-semibold">
          SCORE: <span className="text-[#D9A45B] font-bold text-lg">{score}</span> / {targetHits}
        </div>
        <div className="font-mono-arcade text-sm font-semibold">
          TIME: <span className="text-[#D94355] font-bold text-lg">{timeLeft}s</span>
        </div>
      </div>

      {/* Arena Track */}
      <div className="relative w-full max-w-lg h-28 rounded-3xl bg-[#FFF5E8] border-2 border-[#F5A6B8] overflow-hidden mb-6 flex items-center shadow-inner">
        {/* Target Zone */}
        <div
          className="absolute top-0 bottom-0 left-[38%] w-[24%] bg-[#F5A6B8]/30 border-x-2 border-[#D94355] flex items-center justify-center"
        >
          <span className="font-arcade text-[10px] tracking-widest text-[#D94355] font-bold uppercase">
            ZONE
          </span>
        </div>

        {/* Moving Cherry */}
        <div
          style={{ left: `${pos}%` }}
          className="absolute -translate-x-1/2 w-10 h-10 rounded-full bg-[#D94355] shadow-[0_4px_14px_rgba(217,67,85,0.45)] border-2 border-[#FFFCF7]"
        />
      </div>

      <div className="h-6 mb-4 font-arcade text-sm font-bold tracking-wider">
        {feedback === 'HIT! +1' && <span className="text-[#D9A45B]">{feedback}</span>}
        {feedback === 'MISS!' && <span className="text-[#D94355]">{feedback}</span>}
      </div>

      {status === 'idle' && (
        <button
          onClick={startGame}
          disabled={disabled}
          className="px-10 py-4 rounded-full font-arcade font-bold text-lg bg-[#D94355] text-[#FFFCF7] shadow-[0_6px_0_#9b2634] active:translate-y-1 flex items-center gap-3 hover:brightness-105 transition-all cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" /> START ARENA
        </button>
      )}

      {status === 'playing' && (
        <button
          onClick={handleTap}
          className="px-12 py-5 rounded-full font-arcade font-bold text-xl bg-[#D94355] text-[#FFFCF7] shadow-[0_6px_0_#9b2634] active:translate-y-1 transition-all flex items-center gap-3 cursor-pointer"
        >
          <Crosshair className="w-6 h-6" /> HIT CHERRY
        </button>
      )}
    </div>
  );
}
