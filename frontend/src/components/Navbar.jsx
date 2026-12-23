import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Volume2, VolumeX, Music, Maximize2, Minimize2, Shield } from 'lucide-react';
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
    <header className="sticky top-0 z-40 bg-[#FFF5E8]/95 backdrop-blur-md border-b-2 border-[#F5A6B8]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 group" onClick={() => arcadeAudio.playClick()}>
          <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden bg-[#FFFCF7] border border-[#F5A6B8] flex items-center justify-center">
            <img
              src="/assets/branding/business-logo.png"
              alt="Vidi's Cake Hub"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-arcade font-bold tracking-wide text-base sm:text-xl text-[#4A2922]">
            The Dessert Arcade
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/"
            onClick={() => arcadeAudio.playClick()}
            className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
              location.pathname === '/'
                ? 'bg-[#F5A6B8] text-[#4A2922]'
                : 'text-[#4A2922] hover:bg-[#F5A6B8]/50'
            }`}
          >
            Home
          </Link>

          <Link
            to="/games"
            onClick={() => arcadeAudio.playClick()}
            className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
              location.pathname.startsWith('/games') || location.pathname.startsWith('/play')
                ? 'bg-[#F5A6B8] text-[#4A2922]'
                : 'text-[#4A2922] hover:bg-[#F5A6B8]/50'
            }`}
          >
            Games
          </Link>

          <a
            href="/#how-to-play"
            onClick={() => arcadeAudio.playClick()}
            className="hidden md:inline-block px-3 py-1.5 rounded-full text-sm font-semibold text-[#4A2922] hover:bg-[#F5A6B8]/50 transition-colors"
          >
            How to Play
          </a>

          <a
            href="/#prizes"
            onClick={() => arcadeAudio.playClick()}
            className="hidden md:inline-block px-3 py-1.5 rounded-full text-sm font-semibold text-[#4A2922] hover:bg-[#F5A6B8]/50 transition-colors"
          >
            Prizes
          </a>

          <button
            onClick={toggleSfx}
            title={sfxMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className={`p-2 rounded-full border transition-colors cursor-pointer ${
              sfxMuted
                ? 'border-[#4A2922]/20 text-[#4A2922]/40 bg-[#FFFCF7]'
                : 'border-[#F5A6B8] text-[#4A2922] bg-[#F5A6B8]/35'
            }`}
          >
            {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleBgm}
            title={bgmOn ? 'Mute Arcade Music' : 'Play Arcade Music'}
            className={`p-2 rounded-full border transition-colors cursor-pointer ${
              !bgmOn
                ? 'border-[#4A2922]/20 text-[#4A2922]/40 bg-[#FFFCF7]'
                : 'border-[#D9A45B] text-[#4A2922] bg-[#D9A45B]/30'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          <button
            onClick={toggleFullscreen}
            title="Toggle Fullscreen"
            className="hidden sm:flex p-2 rounded-full border border-[#4A2922]/20 bg-[#FFFCF7] text-[#4A2922] hover:bg-[#F5A6B8]/40 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <Link
            to="/admin"
            title="Owner Admin"
            className="p-2 rounded-full border border-[#4A2922]/20 bg-[#FFFCF7] text-[#4A2922] hover:bg-[#F5A6B8]/50 transition-colors"
          >
            <Shield className="w-4 h-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
