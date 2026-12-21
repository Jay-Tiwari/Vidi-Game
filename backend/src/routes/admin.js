const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { useSupabase, supabase, readStore, writeStore } = require('../db');
const { JWT_SECRET, authenticateAdmin, sanitizeString } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const username = sanitizeString(req.body.username, 64);
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    let adminUser = null;
    if (useSupabase) {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('username', username)
        .single();
      if (!error && data) {
        adminUser = data;
      } else {
        const envUser = process.env.ADMIN_USERNAME || 'admin';
        const envPass = process.env.ADMIN_PASSWORD || '';
        if (envPass && username === envUser && password === envPass) {
          const password_hash = bcrypt.hashSync(envPass, 10);
          const { data: created, error: insertErr } = await supabase
            .from('admin_users')
            .upsert({ username: envUser, password_hash }, { onConflict: 'username' })
            .select()
            .single();
          if (!insertErr && created) {
            adminUser = created;
          } else {
            adminUser = { id: 'env-admin', username: envUser, password_hash };
          }
        }
      }
    } else {
      const store = readStore();
      adminUser = store.admin_users.find((u) => u.username === username) || null;
    }

    if (!adminUser || !bcrypt.compareSync(password, adminUser.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: adminUser.id, username: adminUser.username },
      JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({
      token,
      admin: { id: adminUser.id, username: adminUser.username },
    });
  } catch (err) {
    next(err);
  }
});

router.use(authenticateAdmin);

router.get('/me', (req, res) => {
  res.json({ admin: req.admin });
});

router.get('/stats', async (_req, res, next) => {
  try {
    if (useSupabase) {
      const [{ data: games }, { data: settings }, { data: attempts }, { data: winners }, { data: prizes }, { data: redemptions }] =
        await Promise.all([
          supabase.from('games').select('*').order('created_at', { ascending: true }),
          supabase.from('game_settings').select('*'),
          supabase.from('game_attempts').select('id, game_id, won, created_at'),
          supabase.from('winners').select('*').order('created_at', { ascending: false }),
          supabase.from('prizes').select('*').order('created_at', { ascending: true }),
          supabase.from('prize_redemptions').select('*').order('redeemed_at', { ascending: false }),
        ]);

      const totalAttempts = (attempts || []).length;
      const totalWins = (attempts || []).filter((a) => a.won).length;
      const gameStats = (games || []).map((g) => {
        const gAttempts = (attempts || []).filter((a) => a.game_id === g.id);
        const gWins = gAttempts.filter((a) => a.won).length;
        const gSettings = (settings || []).find((s) => s.game_id === g.id) || null;
        return {
          ...g,
          settings: gSettings,
          attempts: gAttempts.length,
          wins: gWins,
        };
      });

      return res.json({
        totalAttempts,
        totalWins,
        gameStats,
        prizes: prizes || [],
        winners: winners || [],
        redemptions: redemptions || [],
      });
    }

    const store = readStore();
    const totalAttempts = store.game_attempts.length;
    const totalWins = store.game_attempts.filter((a) => a.won).length;
    const gameStats = store.games.map((g) => {
      const gAttempts = store.game_attempts.filter((a) => a.game_id === g.id);
      const gWins = gAttempts.filter((a) => a.won).length;
      const gSettings = store.game_settings.find((s) => s.game_id === g.id) || null;
      return {
        ...g,
        settings: gSettings,
        attempts: gAttempts.length,
        wins: gWins,
      };
    });

    res.json({
      totalAttempts,
      totalWins,
      gameStats,
      prizes: store.prizes,
      winners: [...store.winners].reverse(),
      redemptions: [...store.prize_redemptions].reverse(),
    });
  } catch (err) {
    next(err);
  }
});

router.put('/games/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = {};
    if (typeof req.body.name === 'string') updates.name = sanitizeString(req.body.name, 120);
    if (typeof req.body.description === 'string') updates.description = sanitizeString(req.body.description, 500);
    if (typeof req.body.instructions === 'string') updates.instructions = sanitizeString(req.body.instructions, 800);
    if (['Easy', 'Medium', 'Hard'].includes(req.body.difficulty)) updates.difficulty = req.body.difficulty;
    if (typeof req.body.entry_fee === 'number' && req.body.entry_fee >= 0) updates.entry_fee = req.body.entry_fee;
    if (typeof req.body.is_active === 'boolean') updates.is_active = req.body.is_active;
    updates.updated_at = new Date().toISOString();

    if (useSupabase) {
      const { data, error } = await supabase.from('games').update(updates).eq('id', id).select().single();
      if (error || !data) return res.status(404).json({ error: 'Game not found' });
      return res.json({ game: data });
    }

    const store = readStore();
    const idx = store.games.findIndex((g) => g.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Game not found' });
    store.games[idx] = { ...store.games[idx], ...updates };
    writeStore(store);
    res.json({ game: store.games[idx] });
  } catch (err) {
    next(err);
  }
});

router.put('/games/:id/settings', async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = {};
    if (typeof req.body.duration_seconds === 'number' && req.body.duration_seconds > 0) {
      updates.duration_seconds = Math.round(req.body.duration_seconds);
    }
    if (typeof req.body.win_threshold === 'number' && req.body.win_threshold >= 0) {
      updates.win_threshold = req.body.win_threshold;
    }
    if (typeof req.body.threshold_label === 'string') {
      updates.threshold_label = sanitizeString(req.body.threshold_label, 120);
    }
    if (typeof req.body.difficulty_multiplier === 'number' && req.body.difficulty_multiplier > 0) {
      updates.difficulty_multiplier = req.body.difficulty_multiplier;
    }
    updates.updated_at = new Date().toISOString();

    if (useSupabase) {
      const { data, error } = await supabase
        .from('game_settings')
        .update(updates)
        .eq('game_id', id)
        .select()
        .single();
      if (error || !data) return res.status(404).json({ error: 'Game settings not found' });
      return res.json({ settings: data });
    }

    const store = readStore();
    const idx = store.game_settings.findIndex((s) => s.game_id === id);
    if (idx === -1) return res.status(404).json({ error: 'Game settings not found' });
    store.game_settings[idx] = { ...store.game_settings[idx], ...updates };
    writeStore(store);
    res.json({ settings: store.game_settings[idx] });
  } catch (err) {
    next(err);
  }
});

router.post('/stats/reset', async (req, res, next) => {
  try {
    const gameId = req.body.gameId ? sanitizeString(req.body.gameId, 64) : null;

    if (useSupabase) {
      if (gameId) {
        await supabase.from('winners').delete().eq('game_id', gameId);
        await supabase.from('game_attempts').delete().eq('game_id', gameId);
      } else {
        await supabase.from('prize_redemptions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('winners').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('game_attempts').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      }
      return res.json({ message: 'Statistics reset successfully' });
    }

    const store = readStore();
    if (gameId) {
      const removedWinnerIds = new Set(store.winners.filter((w) => w.game_id === gameId).map((w) => w.id));
      store.prize_redemptions = store.prize_redemptions.filter((r) => !removedWinnerIds.has(r.winner_id));
      store.winners = store.winners.filter((w) => w.game_id !== gameId);
      store.game_attempts = store.game_attempts.filter((a) => a.game_id !== gameId);
    } else {
      store.prize_redemptions = [];
      store.winners = [];
      store.game_attempts = [];
    }
    writeStore(store);
    res.json({ message: 'Statistics reset successfully' });
  } catch (err) {
    next(err);
  }
});

router.get('/prizes', async (_req, res, next) => {
  try {
    if (useSupabase) {
      const { data, error } = await supabase.from('prizes').select('*').order('created_at', { ascending: true });
      if (error) throw error;
      return res.json({ prizes: data });
    }
    const store = readStore();
    res.json({ prizes: store.prizes });
  } catch (err) {
    next(err);
  }
});

router.post('/prizes', async (req, res, next) => {
  try {
    const name = sanitizeString(req.body.name, 120);
    const description = sanitizeString(req.body.description || '', 300);
    const game_id = req.body.game_id ? sanitizeString(req.body.game_id, 64) : null;
    const is_available = req.body.is_available !== false;
    const stock_count = typeof req.body.stock_count === 'number' && req.body.stock_count >= 0 ? Math.round(req.body.stock_count) : 25;

    if (!name) return res.status(400).json({ error: 'Prize name is required' });

    if (useSupabase) {
      const { data, error } = await supabase
        .from('prizes')
        .insert({ name, description, game_id, is_available, stock_count })
        .select()
        .single();
      if (error) throw error;
      return res.status(201).json({ prize: data });
    }

    const store = readStore();
    const now = new Date().toISOString();
    const prize = {
      id: crypto.randomUUID(),
      name,
      description,
      game_id,
      is_available,
      stock_count,
      created_at: now,
      updated_at: now,
    };
    store.prizes.push(prize);
    writeStore(store);
    res.status(201).json({ prize });
  } catch (err) {
    next(err);
  }
});

router.put('/prizes/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = {};
    if (typeof req.body.name === 'string') updates.name = sanitizeString(req.body.name, 120);
    if (typeof req.body.description === 'string') updates.description = sanitizeString(req.body.description, 300);
    if (req.body.game_id !== undefined) updates.game_id = req.body.game_id || null;
    if (typeof req.body.is_available === 'boolean') updates.is_available = req.body.is_available;
    if (typeof req.body.stock_count === 'number' && req.body.stock_count >= 0) updates.stock_count = Math.round(req.body.stock_count);
    updates.updated_at = new Date().toISOString();

    if (useSupabase) {
      const { data, error } = await supabase.from('prizes').update(updates).eq('id', id).select().single();
      if (error || !data) return res.status(404).json({ error: 'Prize not found' });
      return res.json({ prize: data });
    }

    const store = readStore();
    const idx = store.prizes.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Prize not found' });
    store.prizes[idx] = { ...store.prizes[idx], ...updates };
    writeStore(store);
    res.json({ prize: store.prizes[idx] });
  } catch (err) {
    next(err);
  }
});

router.delete('/prizes/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (useSupabase) {
      const { error } = await supabase.from('prizes').delete().eq('id', id);
      if (error) throw error;
      return res.json({ message: 'Prize deleted' });
    }
    const store = readStore();
    store.prizes = store.prizes.filter((p) => p.id !== id);
    writeStore(store);
    res.json({ message: 'Prize deleted' });
  } catch (err) {
    next(err);
  }
});

router.post('/winners/:referenceCode/redeem', async (req, res, next) => {
  try {
    const code = sanitizeString(req.params.referenceCode, 32).toUpperCase();
    const notes = sanitizeString(req.body.notes || '', 300);

    if (useSupabase) {
      const { data: winner, error: wErr } = await supabase
        .from('winners')
        .select('*')
        .eq('reference_code', code)
        .single();
      if (wErr || !winner) return res.status(404).json({ error: 'Winner reference not found' });
      if (winner.is_redeemed) return res.status(400).json({ error: 'Prize already redeemed' });

      await supabase.from('winners').update({ is_redeemed: true }).eq('id', winner.id);
      if (winner.prize_id) {
        const { data: p } = await supabase.from('prizes').select('stock_count').eq('id', winner.prize_id).single();
        if (p && p.stock_count > 0) {
          await supabase.from('prizes').update({ stock_count: p.stock_count - 1 }).eq('id', winner.prize_id);
        }
      }
      const { data: redemption, error: rErr } = await supabase
        .from('prize_redemptions')
        .insert({
          winner_id: winner.id,
          prize_id: winner.prize_id,
          redeemed_by: req.admin.id,
          notes,
        })
        .select()
        .single();
      if (rErr) throw rErr;

      return res.json({ message: 'Prize redeemed', redemption });
    }

    const store = readStore();
    const wIdx = store.winners.findIndex((w) => w.reference_code === code);
    if (wIdx === -1) return res.status(404).json({ error: 'Winner reference not found' });
    if (store.winners[wIdx].is_redeemed) return res.status(400).json({ error: 'Prize already redeemed' });

    store.winners[wIdx].is_redeemed = true;
    if (store.winners[wIdx].prize_id) {
      const pIdx = store.prizes.findIndex((p) => p.id === store.winners[wIdx].prize_id);
      if (pIdx !== -1 && store.prizes[pIdx].stock_count > 0) {
        store.prizes[pIdx].stock_count -= 1;
      }
    }

    const redemption = {
      id: crypto.randomUUID(),
      winner_id: store.winners[wIdx].id,
      prize_id: store.winners[wIdx].prize_id,
      redeemed_by: req.admin.id,
      notes,
      redeemed_at: new Date().toISOString(),
    };
    store.prize_redemptions.push(redemption);
    writeStore(store);
    res.json({ message: 'Prize redeemed', redemption });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
