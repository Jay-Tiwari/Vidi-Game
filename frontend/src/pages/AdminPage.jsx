import { useEffect, useState } from 'react';
import { Shield, LogOut, RotateCcw } from 'lucide-react';
import { adminFetch, adminLogin } from '../utils/api';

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
      <div className="min-h-[calc(100vh-4rem)] arcade-grid-bg flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm glass-panel rounded-2xl p-8 border border-[#ff2a55]/40 neon-border-red"
        >
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-7 h-7 text-[#ff2a55]" />
            <h1 className="font-arcade text-xl font-black text-white">OWNER ADMIN</h1>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-[#ff2a55]/15 border border-[#ff2a55]/40 text-[#ff2a55] text-xs">
              {authError}
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-sm focus:outline-none focus:border-[#00f0ff]"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white text-sm focus:outline-none focus:border-[#00f0ff]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl font-arcade font-bold text-sm bg-gradient-to-r from-[#ff2a55] to-[#b026ff] text-white cursor-pointer hover:opacity-90"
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
    <div className="min-h-[calc(100vh-4rem)] arcade-grid-bg py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-7 h-7 text-[#ff2a55]" />
            <h1 className="font-arcade text-2xl font-black text-white">WINS &amp; LOSSES</h1>
          </div>

          <div className="flex items-center gap-3">
            {message && (
              <span className="px-3 py-1.5 rounded-lg bg-[#00f0ff]/15 border border-[#00f0ff]/40 text-[#00f0ff] text-xs font-semibold">
                {message}
              </span>
            )}
            <button
              onClick={handleResetStats}
              className="px-3 py-2 rounded-xl bg-[#ff2a55]/15 border border-[#ff2a55]/40 text-[#ff2a55] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#ff2a55]/25"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Stats
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {loading && !stats ? (
          <div className="text-center py-12 text-slate-400 font-arcade">Loading stats...</div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-panel rounded-2xl p-5 border border-white/10">
                <div className="text-xs text-slate-400 mb-1">Total Attempts</div>
                <div className="font-mono-arcade text-3xl font-black text-white">
                  {totalAttempts}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5 border border-[#00f0ff]/30">
                <div className="text-xs text-slate-400 mb-1">Total Wins</div>
                <div className="font-mono-arcade text-3xl font-black text-[#00f0ff]">
                  {totalWins}
                </div>
              </div>
              <div className="glass-panel rounded-2xl p-5 border border-[#ff2a55]/30">
                <div className="text-xs text-slate-400 mb-1">Total Losses</div>
                <div className="font-mono-arcade text-3xl font-black text-[#ff2a55]">
                  {totalLosses}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6 border border-white/10">
              <h2 className="font-arcade text-lg font-bold text-white mb-4">Game-Wise Results</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-400 border-b border-white/10">
                    <tr>
                      <th className="pb-3">Game</th>
                      <th className="pb-3">Attempts</th>
                      <th className="pb-3">Wins</th>
                      <th className="pb-3">Losses</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(stats?.gameStats || []).map((g) => (
                      <tr key={g.id}>
                        <td className="py-3 font-semibold text-white">{g.name}</td>
                        <td className="py-3 font-mono-arcade">{g.attempts}</td>
                        <td className="py-3 font-mono-arcade text-[#00f0ff]">{g.wins}</td>
                        <td className="py-3 font-mono-arcade text-[#ff2a55]">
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
