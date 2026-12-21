import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Timer, Target, Brain, Zap, Eye, Hash, Gift } from 'lucide-react';
import { fetchGames } from '../utils/api';
import { arcadeAudio } from '../utils/sound';

const GAME_ICONS = {
  'stop-at-10': Timer,
  'target-tap': Target,
  'memory-challenge': Brain,
  'reaction-master': Zap,
  'cup-shuffle': Eye,
  'lucky-number': Hash,
};

const DIFFICULTY_COLORS = {
  Easy: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/30',
  Medium: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  Hard: 'text-[#ff2a55] bg-[#ff2a55]/10 border-[#ff2a55]/30',
};

export default function GamesPage() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchGames()
      .then((data) => setGames(data.games || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] arcade-grid-bg py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-arcade text-3xl sm:text-4xl font-black text-white mb-2">
            SELECT YOUR <span className="text-[#00f0ff]">CHALLENGE</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base">
            Choose a mini-game below, read the rules, and beat the target to win a treat.
          </p>
        </div>

        {loading && (
          <div className="text-center py-20 text-slate-400 font-arcade">Loading arcade machines...</div>
        )}
        {error && (
          <div className="text-center py-12 text-[#ff2a55] glass-panel rounded-2xl p-6">{error}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, idx) => {
            const Icon = GAME_ICONS[game.slug] || Zap;
            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -6 }}
                className="glass-panel rounded-2xl p-6 border border-white/10 hover:neon-border-blue flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00f0ff]/20 to-[#b026ff]/20 border border-[#00f0ff]/40 flex items-center justify-center text-[#00f0ff]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        DIFFICULTY_COLORS[game.difficulty] || DIFFICULTY_COLORS.Medium
                      }`}
                    >
                      {game.difficulty}
                    </span>
                  </div>

                  <h2 className="font-arcade text-xl font-bold text-white mb-2">{game.name}</h2>
                  <p className="text-sm text-slate-400 mb-4 leading-relaxed">{game.description}</p>

                  <div className="rounded-xl bg-black/40 border border-white/5 p-3 mb-5 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Entry Fee</span>
                      <span className="font-mono-arcade font-bold text-[#00f0ff]">
                        ₹{Number(game.entry_fee).toFixed(0)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Gift className="w-3.5 h-3.5 text-[#b026ff]" /> Prize
                      </span>
                      <span className="font-semibold text-white">
                        {game.prize?.name || 'Stall Treat'}
                      </span>
                    </div>
                  </div>
                </div>

                <Link
                  to={`/play/${game.slug}`}
                  onClick={() => arcadeAudio.playClick()}
                  className="w-full py-3 rounded-xl font-arcade font-bold text-sm bg-gradient-to-r from-[#00f0ff] to-[#b026ff] text-black flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Play className="w-4 h-4 fill-current" /> PLAY GAME
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
