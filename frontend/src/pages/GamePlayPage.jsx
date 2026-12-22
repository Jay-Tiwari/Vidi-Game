import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Info, RotateCcw } from 'lucide-react';
import { fetchGameBySlug, submitAttempt } from '../utils/api';
import { getDisplayGameName } from '../utils/gameNames';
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
        gameName: getDisplayGameName(slug, res.gameName || game?.name),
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
      <div className="min-h-[calc(100vh-4rem)] bakery-sprinkle-bg flex items-center justify-center font-arcade text-[#4A2922]/75 text-lg">
        Loading sweet challenge...
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bakery-sprinkle-bg flex flex-col items-center justify-center p-6 text-center">
        <p className="text-[#D94355] font-arcade text-lg mb-4">{error || 'Game not found'}</p>
        <Link to="/games" className="text-[#4A2922] font-semibold hover:underline">
          &larr; Back to Games
        </Link>
      </div>
    );
  }

  const GameComponent = GAME_COMPONENTS[game.slug];
  const displayName = getDisplayGameName(game.slug, game.name);

  return (
    <div className="min-h-[calc(100vh-4rem)] bakery-sprinkle-bg py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/games"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#4A2922] hover:text-[#D94355] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Games
          </Link>

          <button
            onClick={handlePlayAgain}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFCF7] border-2 border-[#F5A6B8] text-xs font-bold text-[#4A2922] hover:bg-[#F5A6B8]/30 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        {/* Game Header */}
        <div className="bakery-card rounded-3xl p-6 mb-6">
          <h1 className="font-arcade text-2xl sm:text-3xl font-bold text-[#4A2922] mb-3">
            {displayName}
          </h1>

          <div className="flex items-start gap-2.5 text-sm text-[#4A2922]/85 bg-[#FFF5E8] rounded-2xl p-4 border border-[#F5A6B8]/50">
            <Info className="w-4 h-4 text-[#D94355] shrink-0 mt-0.5" />
            <p>{game.instructions}</p>
          </div>
        </div>

        {/* Game Stage */}
        <div className="bakery-card rounded-3xl p-6 sm:p-8">
          {GameComponent ? (
            <GameComponent
              key={attemptKey}
              settings={game.settings}
              onComplete={handleComplete}
              disabled={submitting || Boolean(result)}
            />
          ) : (
            <div className="text-center py-12 text-[#4A2922]/70">Game module unavailable.</div>
          )}
        </div>
      </div>

      <ResultModal result={result} onPlayAgain={handlePlayAgain} />
    </div>
  );
}
