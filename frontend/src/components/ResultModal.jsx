import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Trophy, Cookie, Sparkles, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ResultModal({ result, onPlayAgain }) {
  useEffect(() => {
    if (result?.won) {
      confetti({
        particleCount: 120,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#D9A45B', '#F5A6B8', '#D94355', '#FFF5E8'],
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
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A2922]/45 backdrop-blur-sm"
      >
        <motion.div
          initial={{ scale: 0.88, y: 18, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          className="w-full max-w-md rounded-3xl p-6 sm:p-8 bg-[#FFFCF7] border-2 border-[#F5A6B8] shadow-[0_20px_50px_rgba(74,41,34,0.22)] text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="h-9 w-9 shrink-0 rounded-full overflow-hidden bg-[#FFFCF7] border border-[#F5A6B8] flex items-center justify-center">
              <img
                src="/assets/branding/business-logo.png"
                alt="Vidi's Cake Hub"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-arcade text-sm font-bold text-[#4A2922]/75">
              The Dessert Arcade
            </span>
          </div>

          {result.won ? (
            <>
              <div className="mx-auto w-16 h-16 rounded-2xl bg-[#D9A45B]/20 border-2 border-[#D9A45B] flex items-center justify-center mb-4">
                <Trophy className="w-9 h-9 text-[#D9A45B]" />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9A45B]/20 text-[#4A2922] text-xs font-bold tracking-wider uppercase mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#D9A45B]" /> Sweet Winner
              </div>
              <h2 className="font-arcade text-3xl font-bold text-[#4A2922] mb-2">
                SWEET VICTORY!
              </h2>
              <p className="text-[#4A2922]/80 text-sm mb-5">{result.resultSummary}</p>

              <div className="rounded-2xl bg-[#FFF5E8] border border-[#F5A6B8]/60 p-4 mb-5 space-y-2 text-left">
                <div className="flex justify-between text-xs text-[#4A2922]/70">
                  <span>GAME</span>
                  <span className="text-[#4A2922] font-semibold">{result.gameName}</span>
                </div>
                {result.winner?.prize_name && (
                  <div className="flex justify-between text-xs text-[#4A2922]/70">
                    <span>PRIZE</span>
                    <span className="text-[#D94355] font-bold">{result.winner.prize_name}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-[#F5A6B8]/40">
                  <span className="text-xs text-[#4A2922]/70">REFERENCE</span>
                  <span className="font-mono-arcade text-base font-bold text-[#D94355] tracking-wider">
                    {result.winner?.reference_code}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F5A6B8]/30 border border-[#D94355]/40 text-[#4A2922] font-arcade text-xs sm:text-sm font-bold tracking-wide mb-6">
                SHOW THIS SCREEN TO THE BAKER TO CLAIM YOUR TREAT!
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto w-16 h-16 rounded-2xl bg-[#F5A6B8]/30 border-2 border-[#F5A6B8] flex items-center justify-center mb-4">
                <Cookie className="w-8 h-8 text-[#D94355]" />
              </div>
              <h2 className="font-arcade text-3xl font-bold text-[#4A2922] mb-2">
                OH CRUMBS!
              </h2>
              <p className="text-[#4A2922]/85 text-sm font-medium mb-2">
                That was close! Your sweet victory is still waiting.
              </p>
              <p className="text-[#4A2922]/65 text-xs mb-6">{result.resultSummary}</p>
            </>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onPlayAgain}
              className="flex-1 py-3.5 px-5 rounded-full font-arcade font-bold text-sm bg-[#D94355] text-[#FFFCF7] shadow-[0_6px_0_#9b2634] active:translate-y-1 active:shadow-[0_2px_0_#9b2634] transition-all cursor-pointer"
            >
              {result.won ? 'PLAY AGAIN' : 'TRY AGAIN'}
            </button>
            <Link
              to="/games"
              className="flex-1 py-3.5 px-5 rounded-full font-semibold text-sm bg-[#FFF5E8] border-2 border-[#F5A6B8] text-[#4A2922] hover:bg-[#F5A6B8]/30 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> All Games
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
