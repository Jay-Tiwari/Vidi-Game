import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Timer, Target, Brain, Zap, Eye, Hash } from 'lucide-react';
import { fetchGames } from '../utils/api';
import { arcadeAudio } from '../utils/sound';
import { getDisplayGameName } from '../utils/gameNames';

const GAME_ICONS = {
  'stop-at-10': Timer,
  'target-tap': Target,
  'memory-challenge': Brain,
  'reaction-master': Zap,
  'cup-shuffle': Eye,
  'lucky-number': Hash,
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
    <div className="min-h-[calc(100vh-4rem)] bakery-sprinkle-bg py-10 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-arcade text-3xl sm:text-5xl font-bold text-[#4A2922] mb-2">
            SWEET GAME MENU
          </h1>
          <p className="text-[#4A2922]/80 text-sm sm:text-base">
            Pick a dessert challenge below and play to win a treat!
          </p>
        </div>

        {loading && (
          <div className="text-center py-20 text-[#4A2922]/70 font-arcade text-lg">
            Warming up the bakery arcade...
          </div>
        )}
        {error && (
          <div className="text-center py-12 text-[#D94355] bakery-card rounded-3xl p-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, idx) => {
            const Icon = GAME_ICONS[game.slug] || Zap;
            const displayName = getDisplayGameName(game.slug, game.name);
            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -6 }}
                className="bakery-card rounded-3xl p-6 flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#F5A6B8]/30 border border-[#F5A6B8] flex items-center justify-center text-[#D94355] mb-4">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h2 className="font-arcade text-xl font-bold text-[#4A2922] mb-2">
                    {displayName}
                  </h2>
                  <p className="text-sm text-[#4A2922]/75 mb-6 leading-relaxed">
                    {game.description}
                  </p>
                </div>

                <Link
                  to={`/play/${game.slug}`}
                  onClick={() => arcadeAudio.playClick()}
                  className="w-full py-3.5 rounded-full font-arcade font-bold text-sm bg-[#D94355] text-[#FFFCF7] shadow-[0_5px_0_#9b2634] active:translate-y-1 active:shadow-[0_2px_0_#9b2634] flex items-center justify-center gap-2 transition-all"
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
