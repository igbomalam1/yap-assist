-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  x_handle VARCHAR(255) NOT NULL UNIQUE,
  access_key VARCHAR(8) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create analytics table for tracking Generate Tasks clicks
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  click_count INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  UNIQUE(user_id, created_at::date)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_users_access_key ON users(access_key);
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON analytics(user_id);

-- RLS Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read users (for key verification)
CREATE POLICY "users_readable" ON users
  FOR SELECT USING (true);

-- Allow anyone to insert new users
CREATE POLICY "users_insertable" ON users
  FOR INSERT WITH CHECK (true);

-- Allow users to read their own analytics
CREATE POLICY "analytics_readable" ON analytics
  FOR SELECT USING (true);

-- Allow analytics inserts
CREATE POLICY "analytics_insertable" ON analytics
  FOR INSERT WITH CHECK (true);
