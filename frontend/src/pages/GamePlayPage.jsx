import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Info, Gift, RotateCcw } from 'lucide-react';
import { fetchGameBySlug, submitAttempt } from '../utils/api';
import ResultModal from '../components/ResultModal';
import StopAt10Game from '../games/StopAt10Game';
import TargetTapGame from '../games/TargetTapGame';
import MemoryChallengeGame from '../games/MemoryChallengeGame';
import ReactionMasterGame from '../games/ReactionMasterGame';
import CupShuffleGame from '../games/CupShuffleGame';
import LuckyNumberGame from '../games/LuckyNumberGame';

const GAME_COMPONENTS = {
  'stop-at-10': StopAt10Game,
  'target-tap': TargetTapGame,
  'memory-challenge': MemoryChallengeGame,
  'reaction-master': ReactionMasterGame,
  'cup-shuffle': CupShuffleGame,
  'lucky-number': LuckyNumberGame,
};

export default function GamePlayPage() {
  const { slug } = useParams();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [attemptKey, setAttemptKey] = useState(0);

  useEffect(() => {
    setLoading(true);
    setResult(null);
    fetchGameBySlug(slug)
      .then((data) => setGame(data.game))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleComplete = async ({ won, scoreValue, resultSummary }) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await submitAttempt({
        gameSlug: slug,
        won,
        scoreValue,
        resultSummary,
      });
      setResult({
        won,
        resultSummary,
        gameName: res.gameName || game?.name,
        winner: res.winner,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlayAgain = () => {
    setResult(null);
    setAttemptKey((k) => k + 1);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center font-arcade text-slate-400">
        Loading game...
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-6 text-center">
        <p className="text-[#ff2a55] font-arcade mb-4">{error || 'Game not found'}</p>
        <Link to="/games" className="text-[#00f0ff] hover:underline">
          &larr; Back to Games
        </Link>
      </div>
    );
  }

  const GameComponent = GAME_COMPONENTS[game.slug];

  return (
    <div className="min-h-[calc(100vh-4rem)] arcade-grid-bg py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/games"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Games
          </Link>

          <button
            onClick={handlePlayAgain}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Game Header */}
        <div className="glass-panel rounded-2xl p-6 border border-white/10 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
            <h1 className="font-arcade text-2xl sm:text-3xl font-black text-white">{game.name}</h1>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-lg bg-[#00f0ff]/10 border border-[#00f0ff]/30 font-mono-arcade text-xs font-bold text-[#00f0ff]">
                Fee: ₹{Number(game.entry_fee).toFixed(0)}
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#b026ff]/15 border border-[#b026ff]/30 text-xs font-semibold text-[#b026ff] flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" /> {game.prize?.name || 'Stall Treat'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-sm text-slate-300 bg-black/40 rounded-xl p-3.5 border border-white/5">
            <Info className="w-4 h-4 text-[#00f0ff] shrink-0 mt-0.5" />
            <p>{game.instructions}</p>
          </div>
        </div>

        {/* Game Stage */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-[#00f0ff]/30 neon-border-blue">
          {GameComponent ? (
            <GameComponent
              key={attemptKey}
              settings={game.settings}
              onComplete={handleComplete}
              disabled={submitting || Boolean(result)}
            />
          ) : (
            <div className="text-center py-12 text-slate-400">Game module unavailable.</div>
          )}
        </div>
      </div>

      <ResultModal result={result} onPlayAgain={handlePlayAgain} />
    </div>
  );
}
