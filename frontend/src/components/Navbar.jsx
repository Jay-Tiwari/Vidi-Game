import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CakeSlice, Volume2, VolumeX, Music, Maximize2, Minimize2, Shield } from 'lucide-react';
import { arcadeAudio } from '../utils/sound';

export default function Navbar() {
  const [sfxMuted, setSfxMuted] = useState(false);
  const [bgmOn, setBgmOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const location = useLocation();

  const toggleSfx = () => {
    const next = !sfxMuted;
    setSfxMuted(next);
    arcadeAudio.setSfxMuted(next);
  };

  const toggleBgm = () => {
    const next = !bgmOn;
    setBgmOn(next);
    arcadeAudio.setBgmMuted(!next);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen errors on unsupported devices
    }
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group" onClick={() => arcadeAudio.playClick()}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 via-rose-400 to-amber-300 p-[2px]">
            <div className="w-full h-full bg-[#140d10] rounded-[10px] flex items-center justify-center">
              <CakeSlice className="w-5 h-5 text-pink-300 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <span className="font-arcade font-black tracking-wider text-lg sm:text-xl bg-gradient-to-r from-amber-100 via-pink-300 to-amber-300 bg-clip-text text-transparent">
              CAKE STALL ARCADE
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/games"
            onClick={() => arcadeAudio.playClick()}
            className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
              location.pathname.startsWith('/games')
                ? 'bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/40'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            Games
          </Link>

          <button
            onClick={toggleSfx}
            title={sfxMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`p-2 rounded-lg border transition-colors ${
              sfxMuted
                ? 'border-white/10 text-slate-500 hover:text-slate-300'
                : 'border-[#00f0ff]/30 text-[#00f0ff] bg-[#00f0ff]/10'
            }`}
          >
            {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleBgm}
            title={bgmOn ? 'Mute Arcade Music' : 'Play Arcade Music'}
            className={`p-2 rounded-lg border transition-colors ${
              !bgmOn
                ? 'border-white/10 text-slate-500 hover:text-slate-300'
                : 'border-[#b026ff]/40 text-[#b026ff] bg-[#b026ff]/15'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="hidden sm:flex p-2 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <Link
            to="/admin"
            title="Owner Admin"
            className="p-2 rounded-lg border border-white/10 text-slate-400 hover:text-[#ff2a55] hover:border-[#ff2a55]/40 transition-colors"
          >
            <Shield className="w-4 h-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
