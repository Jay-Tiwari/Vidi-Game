import { useEffect, useState } from 'react';
import { Shield, LogOut, BarChart3, Gamepad2, Gift, CheckCircle2, Trash2, Plus, RotateCcw } from 'lucide-react';
import { adminFetch, adminLogin } from '../utils/api';

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem('arcade_admin_token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState('overview'); // overview | games | prizes
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // New prize form
  const [newPrize, setNewPrize] = useState({ name: '', description: '', game_id: '', stock_count: 25 });
  // Redeem code input
  const [redeemCode, setRedeemCode] = useState('');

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

  const notify = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const updateGame = async (gameId, payload) => {
    await adminFetch(`/games/${gameId}`, token, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    notify('Game updated');
    loadStats();
  };

  const updateSettings = async (gameId, payload) => {
    await adminFetch(`/games/${gameId}/settings`, token, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    notify('Game settings updated');
    loadStats();
  };

  const handleResetStats = async () => {
    if (!window.confirm('Reset all game attempts, winners, and redemption stats?')) return;
    await adminFetch('/stats/reset', token, { method: 'POST', body: JSON.stringify({}) });
    notify('Statistics reset');
    loadStats();
  };

  const handleAddPrize = async (e) => {
    e.preventDefault();
    if (!newPrize.name.trim()) return;
    await adminFetch('/prizes', token, {
      method: 'POST',
      body: JSON.stringify({
        ...newPrize,
        stock_count: Number(newPrize.stock_count),
        game_id: newPrize.game_id || null,
      }),
    });
    setNewPrize({ name: '', description: '', game_id: '', stock_count: 25 });
    notify('Prize added');
    loadStats();
  };

  const handleTogglePrize = async (prize) => {
    await adminFetch(`/prizes/${prize.id}`, token, {
      method: 'PUT',
      body: JSON.stringify({ is_available: !prize.is_available }),
    });
    loadStats();
  };

  const handleDeletePrize = async (id) => {
    await adminFetch(`/prizes/${id}`, token, { method: 'DELETE' });
    notify('Prize deleted');
    loadStats();
  };

  const handleRedeem = async (codeToRedeem) => {
    const code = (codeToRedeem || redeemCode).trim().toUpperCase();
    if (!code) return;
    try {
      await adminFetch(`/winners/${encodeURIComponent(code)}/redeem`, token, {
        method: 'POST',
        body: JSON.stringify({ notes: 'Verified by stall owner' }),
      });
      setRedeemCode('');
      notify(`Prize ${code} marked as redeemed!`);
      loadStats();
    } catch (err) {
      notify(err.message);
    }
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

  return (
    <div className="min-h-[calc(100vh-4rem)] arcade-grid-bg py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-7 h-7 text-[#ff2a55]" />
            <h1 className="font-arcade text-2xl font-black text-white">OWNER DASHBOARD</h1>
          </div>

          <div className="flex items-center gap-3">
            {message && (
              <span className="px-3 py-1.5 rounded-lg bg-[#00f0ff]/15 border border-[#00f0ff]/40 text-[#00f0ff] text-xs font-semibold">
                {message}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'games', label: 'Games & Settings', icon: Gamepad2 },
            { id: 'prizes', label: 'Prizes & Redemptions', icon: Gift },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                  tab === t.id
                    ? 'bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/40'
                    : 'glass-panel text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {loading && !stats ? (
          <div className="text-center py-12 text-slate-400 font-arcade">Loading dashboard...</div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === 'overview' && stats && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="glass-panel rounded-2xl p-5 border border-white/10">
                    <div className="text-xs text-slate-400 mb-1">Total Game Attempts</div>
                    <div className="font-mono-arcade text-3xl font-black text-white">
                      {stats.totalAttempts}
                    </div>
                  </div>
                  <div className="glass-panel rounded-2xl p-5 border border-[#00f0ff]/30">
                    <div className="text-xs text-slate-400 mb-1">Total Successful Wins</div>
                    <div className="font-mono-arcade text-3xl font-black text-[#00f0ff]">
                      {stats.totalWins}
                    </div>
                  </div>
                  <div className="glass-panel rounded-2xl p-5 border border-[#b026ff]/30 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-slate-400 mb-1">Prizes Redeemed</div>
                      <div className="font-mono-arcade text-3xl font-black text-[#b026ff]">
                        {stats.redemptions.length}
                      </div>
                    </div>
                    <button
                      onClick={handleResetStats}
                      className="px-3 py-2 rounded-xl bg-[#ff2a55]/15 border border-[#ff2a55]/40 text-[#ff2a55] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-[#ff2a55]/25"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Stats
                    </button>
                  </div>
                </div>

                {/* Game-wise stats */}
                <div className="glass-panel rounded-2xl p-6 border border-white/10">
                  <h2 className="font-arcade text-lg font-bold text-white mb-4">Game-Wise Statistics</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="pb-3">Game</th>
                          <th className="pb-3">Status</th>
                          <th className="pb-3">Attempts</th>
                          <th className="pb-3">Wins</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {stats.gameStats.map((g) => (
                          <tr key={g.id}>
                            <td className="py-3 font-semibold text-white">{g.name}</td>
                            <td className="py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs ${
                                  g.is_active
                                    ? 'bg-emerald-500/15 text-emerald-400'
                                    : 'bg-slate-500/15 text-slate-400'
                                }`}
                              >
                                {g.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="py-3 font-mono-arcade">{g.attempts}</td>
                            <td className="py-3 font-mono-arcade text-[#00f0ff]">{g.wins}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* GAMES & SETTINGS TAB */}
            {tab === 'games' && stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {stats.gameStats.map((g) => (
                  <div key={g.id} className="glass-panel rounded-2xl p-5 border border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-arcade font-bold text-white">{g.name}</h3>
                      <button
                        onClick={() => updateGame(g.id, { is_active: !g.is_active })}
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          g.is_active
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-white/5 text-slate-400 border border-white/10'
                        }`}
                      >
                        {g.is_active ? 'Active' : 'Disabled'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="text-slate-400 block mb-1">Difficulty</label>
                        <select
                          value={g.difficulty}
                          onChange={(e) => updateGame(g.id, { difficulty: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white"
                        >
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-slate-400 block mb-1">Entry Fee (₹)</label>
                        <input
                          type="number"
                          defaultValue={g.entry_fee}
                          onBlur={(e) => updateGame(g.id, { entry_fee: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white font-mono-arcade"
                        />
                      </div>
                    </div>

                    {g.settings && (
                      <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-white/10">
                        <div>
                          <label className="text-slate-400 block mb-1">Win Threshold</label>
                          <input
                            type="number"
                            step="0.01"
                            defaultValue={g.settings.win_threshold}
                            onBlur={(e) =>
                              updateSettings(g.id, { win_threshold: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white font-mono-arcade"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1">Duration (sec)</label>
                          <input
                            type="number"
                            defaultValue={g.settings.duration_seconds}
                            onBlur={(e) =>
                              updateSettings(g.id, { duration_seconds: Number(e.target.value) })
                            }
                            className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/15 text-white font-mono-arcade"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* PRIZES & REDEMPTIONS TAB */}
            {tab === 'prizes' && stats && (
              <div className="space-y-6">
                {/* Verify & Redeem */}
                <div className="glass-panel rounded-2xl p-6 border border-[#00f0ff]/30">
                  <h2 className="font-arcade text-base font-bold text-white mb-3">
                    Verify &amp; Redeem Winner Code
                  </h2>
                  <div className="flex gap-3 max-w-md">
                    <input
                      type="text"
                      value={redeemCode}
                      onChange={(e) => setRedeemCode(e.target.value)}
                      placeholder="Enter code (e.g. ARC-7X9K2M)"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-mono-arcade uppercase text-sm"
                    />
                    <button
                      onClick={() => handleRedeem()}
                      className="px-5 py-2.5 rounded-xl bg-[#00f0ff] text-black font-arcade font-bold text-xs cursor-pointer"
                    >
                      REDEEM
                    </button>
                  </div>
                </div>

                {/* Add Prize */}
                <form
                  onSubmit={handleAddPrize}
                  className="glass-panel rounded-2xl p-6 border border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                >
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Prize Name</label>
                    <input
                      type="text"
                      value={newPrize.name}
                      onChange={(e) => setNewPrize({ ...newPrize, name: e.target.value })}
                      required
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Assigned Game</label>
                    <select
                      value={newPrize.game_id}
                      onChange={(e) => setNewPrize({ ...newPrize, game_id: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-sm"
                    >
                      <option value="">Any Game</option>
                      {stats.gameStats.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Stock</label>
                    <input
                      type="number"
                      value={newPrize.stock_count}
                      onChange={(e) => setNewPrize({ ...newPrize, stock_count: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white text-sm font-mono-arcade"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#00f0ff] to-[#b026ff] text-black font-arcade font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> ADD PRIZE
                  </button>
                </form>

                {/* Prize List */}
                <div className="glass-panel rounded-2xl p-6 border border-white/10">
                  <h2 className="font-arcade text-base font-bold text-white mb-4">Prize Inventory</h2>
                  <div className="space-y-3">
                    {stats.prizes.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-black/40 border border-white/5"
                      >
                        <div>
                          <div className="font-semibold text-white text-sm">{p.name}</div>
                          <div className="text-xs text-slate-400">Stock: {p.stock_count}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleTogglePrize(p)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                              p.is_available
                                ? 'bg-emerald-500/15 text-emerald-400'
                                : 'bg-slate-500/15 text-slate-400'
                            }`}
                          >
                            {p.is_available ? 'Available' : 'Unavailable'}
                          </button>
                          <button
                            onClick={() => handleDeletePrize(p.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#ff2a55] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Winners */}
                <div className="glass-panel rounded-2xl p-6 border border-white/10">
                  <h2 className="font-arcade text-base font-bold text-white mb-4">Winners &amp; Redemptions</h2>
                  {stats.winners.length === 0 ? (
                    <p className="text-sm text-slate-400">No winners recorded yet.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {stats.winners.map((w) => (
                        <div
                          key={w.id}
                          className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-black/40 border border-white/5 text-sm"
                        >
                          <div>
                            <span className="font-mono-arcade font-bold text-[#b026ff] mr-3">
                              {w.reference_code}
                            </span>
                            <span className="text-white">{w.prize_name}</span>
                          </div>
                          {w.is_redeemed ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-4 h-4" /> Redeemed
                            </span>
                          ) : (
                            <button
                              onClick={() => handleRedeem(w.reference_code)}
                              className="px-3 py-1 rounded-lg bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/40 text-xs font-bold cursor-pointer"
                            >
                              Mark Redeemed
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
