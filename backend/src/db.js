const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const useSupabase = Boolean(supabaseUrl && supabaseKey);

let supabase = null;
if (useSupabase) {
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
  });
}

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function createInitialSeed() {
  const now = new Date().toISOString();
  const adminPassword = process.env.ADMIN_PASSWORD || 'arcadeadmin';
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';

  const games = [
    {
      id: '11111111-1111-4111-8111-111111111101',
      slug: 'stop-at-10',
      name: 'STOP AT 10',
      description: 'Precision timing challenge. Start the digital chronometer and halt it at 10.00 seconds.',
      instructions: 'Press START to launch the timer. Watch the milliseconds fly and press STOP as close to 10.00s as possible. Land within the winning tolerance to claim your treat!',
      difficulty: 'Medium',
      entry_fee: 20,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: '11111111-1111-4111-8111-111111111102',
      slug: 'target-tap',
      name: 'TARGET TAP',
      description: 'High-speed reflex arena. Strike the neon target only when it enters the lock zone.',
      instructions: 'A neon orb sweeps across the arena. Tap or click HIT TARGET when the orb is inside the glowing center zone. Reach the target score before time runs out!',
      difficulty: 'Medium',
      entry_fee: 20,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: '11111111-1111-4111-8111-111111111103',
      slug: 'memory-challenge',
      name: 'MEMORY CHALLENGE',
      description: 'Cybernetic pattern recall. Memorise and replay the escalating sequence of neon pads.',
      instructions: 'Watch the 4 neon pads light up in sequence. Repeat the exact pattern from memory. Complete the required number of rounds without a single mistake to win!',
      difficulty: 'Medium',
      entry_fee: 20,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: '11111111-1111-4111-8111-111111111104',
      slug: 'reaction-master',
      name: 'REACTION MASTER',
      description: 'Pure neural velocity. Wait for the signal flash and strike faster than the threshold.',
      instructions: 'Click START and wait for the screen to flash ELECTRIC GREEN. Do not click early! React faster than the winning millisecond threshold to win.',
      difficulty: 'Easy',
      entry_fee: 10,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: '11111111-1111-4111-8111-111111111105',
      slug: 'cup-shuffle',
      name: 'CUP SHUFFLE',
      description: 'Eagle-eye tracking test. Follow the neon orb as three cyber-cups swap at high speed.',
      instructions: 'Watch where the glowing orb is hidden. Keep your eyes locked on that cup as they shuffle. Pick the right cup after the shuffle stops to win!',
      difficulty: 'Hard',
      entry_fee: 30,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
    {
      id: '11111111-1111-4111-8111-111111111106',
      slug: 'lucky-number',
      name: 'LUCKY NUMBER',
      description: 'Codebreaker deduction. Crack the secret vault number within limited attempts.',
      instructions: 'Guess the secret number within the given range. After each guess you will get a HIGHER or LOWER hint. Crack the code before your guesses run out!',
      difficulty: 'Easy',
      entry_fee: 10,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  ];

  const game_settings = [
    {
      id: '22222222-2222-4222-8222-222222222201',
      game_id: games[0].id,
      duration_seconds: 15,
      win_threshold: 0.15,
      threshold_label: '±0.15s tolerance from 10.00s',
      difficulty_multiplier: 1.0,
      updated_at: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222202',
      game_id: games[1].id,
      duration_seconds: 25,
      win_threshold: 8,
      threshold_label: '8 hits inside target zone',
      difficulty_multiplier: 1.0,
      updated_at: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222203',
      game_id: games[2].id,
      duration_seconds: 60,
      win_threshold: 5,
      threshold_label: 'Complete 5-step sequence',
      difficulty_multiplier: 1.0,
      updated_at: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222204',
      game_id: games[3].id,
      duration_seconds: 15,
      win_threshold: 280,
      threshold_label: 'Under 280ms reaction time',
      difficulty_multiplier: 1.0,
      updated_at: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222205',
      game_id: games[4].id,
      duration_seconds: 20,
      win_threshold: 1,
      threshold_label: '100% correct cup selection',
      difficulty_multiplier: 1.0,
      updated_at: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222206',
      game_id: games[5].id,
      duration_seconds: 45,
      win_threshold: 5,
      threshold_label: 'Guess within 5 attempts (1-50)',
      difficulty_multiplier: 1.0,
      updated_at: now,
    },
  ];

  const prizes = [
    {
      id: '33333333-3333-4333-8333-333333333301',
      name: 'Loaded Cheese Fries',
      description: 'Crispy golden fries topped with melted cheddar & jalapeños.',
      game_id: games[0].id,
      is_available: true,
      stock_count: 40,
      created_at: now,
      updated_at: now,
    },
    {
      id: '33333333-3333-4333-8333-333333333302',
      name: 'Neon Berry Slushie',
      description: 'Ice-cold electric blue & raspberry slushie.',
      game_id: games[1].id,
      is_available: true,
      stock_count: 50,
      created_at: now,
      updated_at: now,
    },
    {
      id: '33333333-3333-4333-8333-333333333303',
      name: 'Classic Smash Burger',
      description: 'Juicy grilled patty with signature arcade sauce.',
      game_id: games[2].id,
      is_available: true,
      stock_count: 25,
      created_at: now,
      updated_at: now,
    },
    {
      id: '33333333-3333-4333-8333-333333333304',
      name: 'Choco Churro Bites',
      description: 'Warm cinnamon-sugar churros with dark chocolate dip.',
      game_id: games[3].id,
      is_available: true,
      stock_count: 60,
      created_at: now,
      updated_at: now,
    },
    {
      id: '33333333-3333-4333-8333-333333333305',
      name: 'Supreme Combo Box',
      description: 'Mini burger, fries, and a chilled soda.',
      game_id: games[4].id,
      is_available: true,
      stock_count: 15,
      created_at: now,
      updated_at: now,
    },
    {
      id: '33333333-3333-4333-8333-333333333306',
      name: 'Caramel Popcorn Tub',
      description: 'Freshly popped sweet & crunchy caramel corn.',
      game_id: games[5].id,
      is_available: true,
      stock_count: 50,
      created_at: now,
      updated_at: now,
    },
  ];

  const admin_users = [
    {
      id: '00000000-0000-4000-8000-000000000001',
      username: adminUsername,
      password_hash: bcrypt.hashSync(adminPassword, 10),
      created_at: now,
    },
  ];

  return {
    admin_users,
    games,
    game_settings,
    prizes,
    game_attempts: [],
    winners: [],
    prize_redemptions: [],
  };
}

function readStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialSeed();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeStore(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function generateReferenceCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'ARC-';
  for (let i = 0; i < 6; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return code;
}

async function seedSupabaseIfEmpty() {
  if (!useSupabase) return;
  const { data: existing, error } = await supabase.from('games').select('id').limit(1);
  if (error || (existing && existing.length > 0)) return;

  const seed = createInitialSeed();
  await supabase.from('games').upsert(seed.games, { onConflict: 'slug' });
  await supabase.from('game_settings').upsert(seed.game_settings, { onConflict: 'game_id' });
  await supabase.from('prizes').upsert(seed.prizes, { onConflict: 'id' });
}

module.exports = {
  useSupabase,
  supabase,
  readStore,
  writeStore,
  generateReferenceCode,
  seedSupabaseIfEmpty,
};
