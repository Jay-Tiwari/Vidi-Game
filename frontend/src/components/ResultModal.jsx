import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Sparkles, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ResultModal({ result, onPlayAgain }) {
  useEffect(() => {
    if (result?.won) {
      confetti({
        particleCount: 110,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#00f0ff', '#b026ff', '#ff2a55', '#ffffff'],
      });
    }
  }, [result]);

  if (!result) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.85, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className={`w-full max-w-md rounded-2xl p-6 sm:p-8 glass-panel border text-center ${
            result.won ? 'neon-border-blue' : 'neon-border-red'
          }`}
        >
          {result.won ? (
            <>
              <div className="mx-auto w-16 h-16 rounded-2xl bg-[#00f0ff]/15 border border-[#00f0ff]/50 flex items-center justify-center mb-4">
                <Trophy className="w-9 h-9 text-[#00f0ff]" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00f0ff]/15 text-[#00f0ff] text-xs font-bold tracking-widest uppercase mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Winner!
              </div>
              <h2 className="font-arcade text-2xl sm:text-3xl font-black text-white mb-2">
                CONGRATULATIONS!
              </h2>
              <p className="text-slate-300 text-sm mb-5">{result.resultSummary}</p>

              <div className="rounded-xl bg-black/50 border border-white/10 p-4 mb-5 space-y-2 text-left">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>GAME</span>
                  <span className="text-white font-semibold">{result.gameName}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>PRIZE WON</span>
                  <span className="text-[#00f0ff] font-bold">{result.winner?.prize_name}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/10">
                  <span className="text-xs text-slate-400">REFERENCE</span>
                  <span className="font-mono-arcade text-base font-extrabold text-[#b026ff] tracking-wider">
                    {result.winner?.reference_code}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#ff2a55]/15 border border-[#ff2a55]/40 text-[#ff2a55] font-arcade text-xs sm:text-sm font-bold tracking-wider mb-6">
                SHOW THIS SCREEN TO THE STALL OWNER
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto w-16 h-16 rounded-2xl bg-[#ff2a55]/15 border border-[#ff2a55]/40 flex items-center justify-center mb-4">
                <RotateCcw className="w-8 h-8 text-[#ff2a55]" />
              </div>
              <h2 className="font-arcade text-2xl font-black text-white mb-2">
                NICE TRY!
              </h2>
              <p className="text-[#ff2a55] font-arcade text-sm font-bold tracking-wider mb-3">
                BETTER LUCK NEXT TIME
              </p>
              <p className="text-slate-300 text-sm mb-6">{result.resultSummary}</p>
            </>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onPlayAgain}
              className="flex-1 py-3 px-4 rounded-xl font-arcade font-bold text-sm bg-gradient-to-r from-[#00f0ff] to-[#b026ff] text-black hover:opacity-90 transition-opacity cursor-pointer"
            >
              PLAY AGAIN
            </button>
            <Link
              to="/games"
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> All Games
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
