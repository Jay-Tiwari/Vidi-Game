import { useEffect, useState } from 'react';
import { Shield, LogOut, RotateCcw } from 'lucide-react';
import { adminFetch, adminLogin } from '../utils/api';
import { getDisplayGameName } from '../utils/gameNames';

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem('arcade_admin_token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadStats = async (activeToken = token) => {
    if (!activeToken) return;
    setLoading(true);
    try {
      const data = await adminFetch('/stats', activeToken);
      setStats(data);
    } catch (err) {
      if (err.message.toLowerCase().includes('unauthorized')) {
        sessionStorage.removeItem('arcade_admin_token');
        setToken('');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadStats(token);
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await adminLogin(username, password);
      sessionStorage.setItem('arcade_admin_token', res.token);
      setToken(res.token);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('arcade_admin_token');
    setToken('');
    setStats(null);
  };

  const handleResetStats = async () => {
    if (!window.confirm('Reset all win and loss statistics?')) return;
    await adminFetch('/stats/reset', token, { method: 'POST', body: JSON.stringify({}) });
    setMessage('Statistics reset');
    setTimeout(() => setMessage(''), 3000);
    loadStats();
  };

  if (!token) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bakery-sprinkle-bg flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bakery-card rounded-3xl p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="h-9 w-9 shrink-0 rounded-full overflow-hidden bg-[#FFFCF7] border border-[#F5A6B8] flex items-center justify-center">
              <img
                src="/assets/branding/business-logo.png"
                alt="Vidi's Cake Hub"
                className="w-full h-full object-contain"
              />
            </div>
            <Shield className="w-6 h-6 text-[#D94355]" />
            <h1 className="font-arcade text-xl font-bold text-[#4A2922]">OWNER ADMIN</h1>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-2xl bg-[#D94355]/10 border border-[#D94355]/40 text-[#D94355] text-xs font-medium">
              {authError}
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-xs font-semibold text-[#4A2922]/80 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5E8] border border-[#F5A6B8] text-[#4A2922] text-sm focus:outline-none focus:border-[#D94355]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4A2922]/80 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5E8] border border-[#F5A6B8] text-[#4A2922] text-sm focus:outline-none focus:border-[#D94355]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full font-arcade font-bold text-sm bg-[#D94355] text-[#FFFCF7] shadow-[0_5px_0_#9b2634] active:translate-y-1 cursor-pointer hover:brightness-105 transition-all"
          >
            SIGN IN
          </button>
        </form>
      </div>
    );
  }

  const totalAttempts = stats?.totalAttempts ?? 0;
  const totalWins = stats?.totalWins ?? 0;
  const totalLosses = Math.max(0, totalAttempts - totalWins);

  return (
    <div className="min-h-[calc(100vh-4rem)] bakery-sprinkle-bg py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 shrink-0 rounded-full overflow-hidden bg-[#FFFCF7] border border-[#F5A6B8] flex items-center justify-center">
              <img
                src="/assets/branding/business-logo.png"
                alt="Vidi's Cake Hub"
                className="w-full h-full object-contain"
              />
            </div>
            <Shield className="w-6 h-6 text-[#D94355]" />
            <h1 className="font-arcade text-2xl font-bold text-[#4A2922]">WINS &amp; LOSSES</h1>
          </div>

          <div className="flex items-center gap-3">
            {message && (
              <span className="px-3 py-1.5 rounded-full bg-[#D9A45B]/20 border border-[#D9A45B] text-[#4A2922] text-xs font-semibold">
                {message}
              </span>
            )}
            <button
              onClick={handleResetStats}
              className="px-4 py-2 rounded-full bg-[#D94355]/10 border border-[#D94355]/40 text-[#D94355] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#D94355]/20"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Stats
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-full bg-[#FFFCF7] border border-[#F5A6B8] text-xs font-semibold text-[#4A2922] hover:bg-[#F5A6B8]/30 flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {loading && !stats ? (
          <div className="text-center py-12 text-[#4A2922]/70 font-arcade">Loading stats...</div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bakery-card rounded-3xl p-5">
                <div className="text-xs font-semibold text-[#4A2922]/70 mb-1">Total Attempts</div>
                <div className="font-mono-arcade text-3xl font-bold text-[#4A2922]">
                  {totalAttempts}
                </div>
              </div>
              <div className="bakery-card rounded-3xl p-5">
                <div className="text-xs font-semibold text-[#4A2922]/70 mb-1">Total Wins</div>
                <div className="font-mono-arcade text-3xl font-bold text-[#D9A45B]">
                  {totalWins}
                </div>
              </div>
              <div className="bakery-card rounded-3xl p-5">
                <div className="text-xs font-semibold text-[#4A2922]/70 mb-1">Total Losses</div>
                <div className="font-mono-arcade text-3xl font-bold text-[#D94355]">
                  {totalLosses}
                </div>
              </div>
            </div>

            <div className="bakery-card rounded-3xl p-6">
              <h2 className="font-arcade text-lg font-bold text-[#4A2922] mb-4">Game-Wise Results</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-[#4A2922]/70 border-b-2 border-[#F5A6B8]/40">
                    <tr>
                      <th className="pb-3">Game</th>
                      <th className="pb-3">Attempts</th>
                      <th className="pb-3">Wins</th>
                      <th className="pb-3">Losses</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5A6B8]/25">
                    {(stats?.gameStats || []).map((g) => (
                      <tr key={g.id}>
                        <td className="py-3 font-semibold text-[#4A2922]">
                          {getDisplayGameName(g.slug, g.name)}
                        </td>
                        <td className="py-3 font-mono-arcade text-[#4A2922]">{g.attempts}</td>
                        <td className="py-3 font-mono-arcade font-bold text-[#D9A45B]">{g.wins}</td>
                        <td className="py-3 font-mono-arcade font-bold text-[#D94355]">
                          {Math.max(0, g.attempts - g.wins)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
