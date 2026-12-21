const express = require('express');
const crypto = require('crypto');
const { useSupabase, supabase, readStore, writeStore, generateReferenceCode, seedSupabaseIfEmpty } = require('../db');
const { sanitizeString } = require('../middleware/auth');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', mode: useSupabase ? 'supabase' : 'local-json' });
});

router.get('/games', async (_req, res, next) => {
  try {
    if (useSupabase) {
      await seedSupabaseIfEmpty();
      const { data: games, error } = await supabase
        .from('games')
        .select('*, game_settings(*), prizes(*)')
        .eq('is_active', true)
        .order('created_at', { ascending: true });
      if (error) throw error;

      const formatted = games.map((g) => ({
        ...g,
        settings: g.game_settings?.[0] || g.game_settings || null,
        prize: (g.prizes || []).find((p) => p.is_available && p.stock_count > 0) || g.prizes?.[0] || null,
      }));
      return res.json({ games: formatted });
    }

    const store = readStore();
    const games = store.games
      .filter((g) => g.is_active)
      .map((g) => {
        const settings = store.game_settings.find((s) => s.game_id === g.id) || null;
        const prize =
          store.prizes.find((p) => p.game_id === g.id && p.is_available && p.stock_count > 0) ||
          store.prizes.find((p) => p.game_id === g.id) ||
          null;
        return { ...g, settings, prize };
      });
    res.json({ games });
  } catch (err) {
    next(err);
  }
});

router.get('/games/:slug', async (req, res, next) => {
  try {
    const slug = sanitizeString(req.params.slug, 64);
    if (useSupabase) {
      const { data: game, error } = await supabase
        .from('games')
        .select('*, game_settings(*), prizes(*)')
        .eq('slug', slug)
        .single();
      if (error || !game) return res.status(404).json({ error: 'Game not found' });
      return res.json({
        game: {
          ...game,
          settings: game.game_settings?.[0] || game.game_settings || null,
          prize: (game.prizes || []).find((p) => p.is_available && p.stock_count > 0) || game.prizes?.[0] || null,
        },
      });
    }

    const store = readStore();
    const game = store.games.find((g) => g.slug === slug);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    const settings = store.game_settings.find((s) => s.game_id === game.id) || null;
    const prize =
      store.prizes.find((p) => p.game_id === game.id && p.is_available && p.stock_count > 0) ||
      store.prizes.find((p) => p.game_id === game.id) ||
      null;
    res.json({ game: { ...game, settings, prize } });
  } catch (err) {
    next(err);
  }
});

router.post('/attempts', async (req, res, next) => {
  try {
    const gameSlug = sanitizeString(req.body.gameSlug, 64);
    const won = Boolean(req.body.won);
    const scoreValue = typeof req.body.scoreValue === 'number' ? req.body.scoreValue : null;
    const resultSummary = sanitizeString(req.body.resultSummary || '', 255);

    if (!gameSlug) {
      return res.status(400).json({ error: 'gameSlug is required' });
    }

    if (useSupabase) {
      const { data: game, error: gErr } = await supabase
        .from('games')
        .select('*, prizes(*)')
        .eq('slug', gameSlug)
        .single();
      if (gErr || !game) return res.status(404).json({ error: 'Game not found' });
      if (!game.is_active) return res.status(400).json({ error: 'Game is currently inactive' });

      const { data: attempt, error: aErr } = await supabase
        .from('game_attempts')
        .insert({
          game_id: game.id,
          won,
          score_value: scoreValue,
          result_summary: resultSummary,
        })
        .select()
        .single();
      if (aErr) throw aErr;

      let winner = null;
      if (won) {
        const prize =
          (game.prizes || []).find((p) => p.is_available && p.stock_count > 0) ||
          game.prizes?.[0] ||
          null;
        const referenceCode = generateReferenceCode();
        const { data: wData, error: wErr } = await supabase
          .from('winners')
          .insert({
            attempt_id: attempt.id,
            game_id: game.id,
            prize_id: prize ? prize.id : null,
            reference_code: referenceCode,
            prize_name: prize ? prize.name : 'Stall Special Treat',
            is_redeemed: false,
          })
          .select()
          .single();
        if (wErr) throw wErr;
        winner = wData;
      }

      return res.status(201).json({
        attempt,
        winner,
        gameName: game.name,
      });
    }

    const store = readStore();
    const game = store.games.find((g) => g.slug === gameSlug);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (!game.is_active) return res.status(400).json({ error: 'Game is currently inactive' });

    const now = new Date().toISOString();
    const attempt = {
      id: crypto.randomUUID(),
      game_id: game.id,
      won,
      score_value: scoreValue,
      result_summary: resultSummary,
      created_at: now,
    };
    store.game_attempts.push(attempt);

    let winner = null;
    if (won) {
      const prize =
        store.prizes.find((p) => p.game_id === game.id && p.is_available && p.stock_count > 0) ||
        store.prizes.find((p) => p.game_id === game.id) ||
        null;
      let referenceCode = generateReferenceCode();
      while (store.winners.some((w) => w.reference_code === referenceCode)) {
        referenceCode = generateReferenceCode();
      }
      winner = {
        id: crypto.randomUUID(),
        attempt_id: attempt.id,
        game_id: game.id,
        prize_id: prize ? prize.id : null,
        reference_code: referenceCode,
        prize_name: prize ? prize.name : 'Stall Special Treat',
        is_redeemed: false,
        created_at: now,
      };
      store.winners.push(winner);
    }

    writeStore(store);
    res.status(201).json({
      attempt,
      winner,
      gameName: game.name,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/winners/:referenceCode', async (req, res, next) => {
  try {
    const code = sanitizeString(req.params.referenceCode, 32).toUpperCase();
    if (useSupabase) {
      const { data: winner, error } = await supabase
        .from('winners')
        .select('*, games(name, slug)')
        .eq('reference_code', code)
        .single();
      if (error || !winner) return res.status(404).json({ error: 'Winner reference not found' });
      return res.json({ winner });
    }

    const store = readStore();
    const winner = store.winners.find((w) => w.reference_code === code);
    if (!winner) return res.status(404).json({ error: 'Winner reference not found' });
    const game = store.games.find((g) => g.id === winner.game_id);
    res.json({ winner: { ...winner, games: game ? { name: game.name, slug: game.slug } : null } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
