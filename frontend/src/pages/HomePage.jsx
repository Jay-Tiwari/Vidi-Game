import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Sparkles, Trophy, Zap, Timer, Target, Brain, Eye, Hash } from 'lucide-react';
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

export default function HomePage() {
  const [games, setGames] = useState([]);

  useEffect(() => {
    fetchGames()
      .then((data) => setGames(data.games || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] arcade-grid-bg">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 px-4 sm:px-6">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[620px] h-[320px] bg-[#b026ff]/20 blur-[120px] pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel border border-[#00f0ff]/30 text-[#00f0ff] text-xs font-bold tracking-widest uppercase mb-6"
          >
            <Sparkles className="w-3.5 h-3.5" /> Skill-Based Arcade • Instant Treats
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="font-arcade text-4xl sm:text-6xl md:text-7xl font-black tracking-tight mb-4 bg-gradient-to-r from-[#00f0ff] via-white to-[#ff2a55] bg-clip-text text-transparent"
          >
            STALL ARCADE
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="font-arcade text-sm sm:text-lg tracking-[0.2em] text-slate-300 mb-10"
          >
            PLAY YOUR LUCK. BEAT THE GAME. WIN A TREAT.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Link
              to="/games"
              onClick={() => arcadeAudio.playClick()}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-arcade font-black text-lg bg-gradient-to-r from-[#ff2a55] via-[#b026ff] to-[#00f0ff] text-white shadow-[0_0_30px_rgba(176,38,255,0.45)] hover:scale-105 active:scale-95 transition-transform"
            >
              <Play className="w-6 h-6 fill-current" />
              PLAY NOW
            </Link>
          </motion.div>
        </div>
      </section>

      {/* How to Play */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: 'Pay at the Stall',
              desc: 'Pay the entry fee in cash to the stall owner to unlock your attempt.',
              accent: 'text-[#00f0ff] border-[#00f0ff]/30',
            },
            {
              step: '02',
              title: 'Beat the Challenge',
              desc: 'Pick any of the 6 skill-based mini-games and beat the winning target.',
              accent: 'text-[#b026ff] border-[#b026ff]/30',
            },
            {
              step: '03',
              title: 'Claim Your Treat',
              desc: 'Show your winning screen and reference code to the stall owner for your prize!',
              accent: 'text-[#ff2a55] border-[#ff2a55]/30',
            },
          ].map((item) => (
            <div key={item.step} className={`glass-panel rounded-2xl p-6 border ${item.accent}`}>
              <span className="font-mono-arcade text-xs font-bold tracking-widest opacity-80">
                STEP {item.step}
              </span>
              <h3 className="font-arcade text-lg font-bold text-white mt-1 mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Available Games Preview */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-arcade text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#00f0ff]" /> Available Games
          </h2>
          <Link to="/games" className="text-sm font-semibold text-[#00f0ff] hover:underline">
            View All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {games.map((game) => {
            const Icon = GAME_ICONS[game.slug] || Zap;
            return (
              <Link
                key={game.id}
                to={`/play/${game.slug}`}
                onClick={() => arcadeAudio.playClick()}
                className="glass-panel rounded-2xl p-5 border border-white/10 hover:border-[#00f0ff]/50 transition-all group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-[#00f0ff]/10 border border-[#00f0ff]/30 flex items-center justify-center text-[#00f0ff] group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 font-mono-arcade text-xs font-bold text-[#00f0ff]">
                    ₹{Number(game.entry_fee).toFixed(0)} / play
                  </span>
                </div>
                <h3 className="font-arcade font-bold text-white text-base mb-1">{game.name}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 mb-3">{game.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Prize: <strong className="text-slate-200">{game.prize?.name || 'Stall Treat'}</strong>
                  </span>
                  <span className="text-[#b026ff] font-semibold">{game.difficulty}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Rules & Prize Info */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-white/10">
          <h3 className="font-arcade text-lg font-bold text-white mb-3">Arcade Rules &amp; Prize Info</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-300">
            <li>• One cash entry fee covers one single game attempt.</li>
            <li>• All games are 100% skill-based with transparent winning targets.</li>
            <li>• Winners must show the Win Screen &amp; reference code immediately.</li>
            <li>• Prizes are redeemed directly at the stall counter while stocks last.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
