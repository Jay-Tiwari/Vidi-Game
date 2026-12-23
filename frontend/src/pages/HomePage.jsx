import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Sparkles, CakeSlice, Cookie, Cherry, Timer, Target, Brain, Zap, Eye, Hash, Gift } from 'lucide-react';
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

export default function HomePage() {
  const [games, setGames] = useState([]);

  useEffect(() => {
    fetchGames()
      .then((data) => setGames(data.games || []))
      .catch(() => {});
  }, []);

  const prizes = games
    .map((g) => ({ gameName: getDisplayGameName(g.slug, g.name), prize: g.prize }))
    .filter((item) => item.prize);

  return (
    <div className="min-h-[calc(100vh-4rem)] bakery-sprinkle-bg">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6">
        {/* Floating Dessert Visuals */}
        <div className="hidden sm:block absolute top-12 left-10 text-[#F5A6B8] opacity-80 animate-float-slow pointer-events-none">
          <CakeSlice className="w-12 h-12" />
        </div>
        <div className="hidden sm:block absolute top-16 right-12 text-[#D9A45B] opacity-80 animate-float-slow pointer-events-none">
          <Cookie className="w-12 h-12" />
        </div>
        <div className="hidden md:block absolute bottom-10 left-20 text-[#D94355] opacity-75 animate-float-slow pointer-events-none">
          <Cherry className="w-10 h-10" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-3 mb-5"
          >
            <div className="h-24 w-24 sm:h-28 sm:w-28 shrink-0 rounded-full overflow-hidden bg-[#FFFCF7] border-2 border-[#F5A6B8] shadow-sm flex items-center justify-center">
              <img
                src="/assets/branding/business-logo.png"
                alt="Vidi's Cake Hub"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFCF7] border-2 border-[#F5A6B8] text-[#4A2922] text-xs font-bold tracking-wider uppercase shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#D9A45B]" /> The Dessert Arcade
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="font-arcade text-4xl sm:text-6xl font-bold tracking-tight text-[#4A2922] mb-4"
          >
            LIFE IS SWEETER WHEN YOU PLAY!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.12 }}
            className="text-base sm:text-xl text-[#4A2922]/80 max-w-2xl mx-auto mb-8"
          >
            Take a break, play a game and stand a chance to win something delicious!
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col items-center gap-4"
          >
            <Link
              to="/games"
              onClick={() => arcadeAudio.playClick()}
              className="inline-flex items-center gap-3 px-10 py-4 rounded-full font-arcade font-bold text-xl bg-[#D94355] text-[#FFFCF7] shadow-[0_7px_0_#9b2634] hover:brightness-105 active:translate-y-1 active:shadow-[0_3px_0_#9b2634] transition-all"
            >
              <Play className="w-6 h-6 fill-current" />
              LET&apos;S PLAY!
            </Link>
            <span className="text-sm font-medium text-[#4A2922]/75">
              Six games. Sweet challenges. Delicious rewards.
            </span>
          </motion.div>
        </div>
      </section>

      {/* Featured Games */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-arcade text-2xl sm:text-3xl font-bold text-[#4A2922]">
            Featured Games
          </h2>
          <Link to="/games" className="text-sm font-semibold text-[#D94355] hover:underline">
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => {
            const Icon = GAME_ICONS[game.slug] || CakeSlice;
            const displayName = getDisplayGameName(game.slug, game.name);
            return (
              <Link
                key={game.id}
                to={`/play/${game.slug}`}
                onClick={() => arcadeAudio.playClick()}
                className="bakery-card rounded-3xl p-6 hover:-translate-y-1 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F5A6B8]/30 border border-[#F5A6B8] flex items-center justify-center text-[#D94355] mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-arcade font-bold text-[#4A2922] text-lg mb-1.5">
                  {displayName}
                </h3>
                <p className="text-sm text-[#4A2922]/75 line-clamp-2">{game.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How to Play */}
      <section id="how-to-play" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="font-arcade text-2xl sm:text-3xl font-bold text-[#4A2922] mb-6">
          How to Play
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            'Choose your favourite game.',
            'Pay the stall owner.',
            'Play your challenge.',
            'Show your result to the owner.',
            'Claim your delicious reward if you win.',
          ].map((text, idx) => (
            <div key={idx} className="bakery-card rounded-3xl p-5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#F5A6B8]/40 text-[#4A2922] font-arcade font-bold text-sm mb-3">
                {idx + 1}
              </span>
              <p className="text-sm font-medium text-[#4A2922]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sweet Rewards */}
      <section id="prizes" className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <h2 className="font-arcade text-2xl sm:text-3xl font-bold text-[#4A2922] mb-6 flex items-center gap-2">
          <Gift className="w-6 h-6 text-[#D94355]" /> Sweet Rewards
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {prizes.map((item, idx) => (
            <div key={idx} className="bakery-card rounded-3xl p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#D9A45B]/20 border border-[#D9A45B]/60 flex items-center justify-center text-[#D9A45B] shrink-0">
                <CakeSlice className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-arcade font-bold text-[#4A2922] text-base">
                  {item.prize.name}
                </h3>
                {item.prize.description && (
                  <p className="text-xs text-[#4A2922]/75 mt-1">{item.prize.description}</p>
                )}
                <span className="inline-block mt-2 text-[11px] font-semibold text-[#D94355]">
                  Win in {item.gameName}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-[#F5A6B8]/40 bg-[#FFFCF7] py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden bg-[#FFFCF7] border border-[#F5A6B8] flex items-center justify-center">
              <img
                src="/assets/branding/business-logo.png"
                alt="Vidi's Cake Hub"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-arcade font-bold text-lg text-[#4A2922]">
                The Dessert Arcade
              </div>
              <div className="text-xs text-[#4A2922]/70">
                Six games. Sweet challenges. Delicious rewards.
              </div>
            </div>
          </div>
          <div className="text-xs text-[#4A2922]/65">
            &copy; {new Date().getFullYear()} The Dessert Arcade. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
