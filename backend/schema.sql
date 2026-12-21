-- STALL ARCADE - PostgreSQL / Supabase Schema
-- Run this in your Supabase SQL Editor to initialize the database.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. admin_users
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(64) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. games
CREATE TABLE IF NOT EXISTS games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  instructions TEXT NOT NULL,
  difficulty VARCHAR(24) NOT NULL DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  entry_fee NUMERIC(10, 2) NOT NULL DEFAULT 10.00 CHECK (entry_fee >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. game_settings
CREATE TABLE IF NOT EXISTS game_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  duration_seconds INTEGER NOT NULL DEFAULT 30 CHECK (duration_seconds > 0),
  win_threshold NUMERIC(10, 4) NOT NULL DEFAULT 1.0,
  threshold_label VARCHAR(120) NOT NULL DEFAULT 'Target',
  difficulty_multiplier NUMERIC(5, 2) NOT NULL DEFAULT 1.0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (game_id)
);

-- 4. prizes
CREATE TABLE IF NOT EXISTS prizes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  description TEXT DEFAULT '',
  game_id UUID REFERENCES games(id) ON DELETE SET NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  stock_count INTEGER NOT NULL DEFAULT 50 CHECK (stock_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. game_attempts
CREATE TABLE IF NOT EXISTS game_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  won BOOLEAN NOT NULL DEFAULT FALSE,
  score_value NUMERIC(12, 4),
  result_summary VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. winners
CREATE TABLE IF NOT EXISTS winners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES game_attempts(id) ON DELETE CASCADE,
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  prize_id UUID REFERENCES prizes(id) ON DELETE SET NULL,
  reference_code VARCHAR(32) UNIQUE NOT NULL,
  prize_name VARCHAR(120) NOT NULL,
  is_redeemed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. prize_redemptions
CREATE TABLE IF NOT EXISTS prize_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  winner_id UUID NOT NULL REFERENCES winners(id) ON DELETE CASCADE,
  prize_id UUID REFERENCES prizes(id) ON DELETE SET NULL,
  redeemed_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  notes TEXT DEFAULT '',
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (winner_id)
);

CREATE INDEX IF NOT EXISTS idx_game_attempts_game_id ON game_attempts(game_id);
CREATE INDEX IF NOT EXISTS idx_winners_reference_code ON winners(reference_code);
CREATE INDEX IF NOT EXISTS idx_winners_game_id ON winners(game_id);
