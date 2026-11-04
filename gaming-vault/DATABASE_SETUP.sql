/**
 * DATABASE SETUP GUIDE FOR GAMING VAULT
 * This file contains all SQL needed to set up Supabase tables
 */

/**
 * STEP 1: Create Games Table
 * This table stores all game information
 */
CREATE TABLE games (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT,
  price DECIMAL NOT NULL,
  original_price DECIMAL,
  discount SMALLINT DEFAULT 0,
  image TEXT NOT NULL,
  background TEXT,
  rating DECIMAL(3,1) DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  genre TEXT[] DEFAULT ARRAY['Action'],
  developer TEXT NOT NULL,
  publisher TEXT,
  release_date DATE,
  min_requirements JSONB DEFAULT '{
    "os": "",
    "cpu": "",
    "ram": "",
    "gpu": ""
  }',
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  screenshots TEXT[] DEFAULT ARRAY[]::TEXT[],
  videos TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

/**
 * STEP 2: Create Users Table (for authentication)
 * This is typically created by Supabase Auth automatically
 */
-- Supabase creates this automatically, but here's the structure:
-- CREATE TABLE auth.users (
--   id UUID PRIMARY KEY,
--   email TEXT NOT NULL UNIQUE,
--   ...
-- );

/**
 * STEP 3: Create Library Items Table
 * Tracks which games a user has purchased/owns
 */
CREATE TABLE library_items (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id BIGINT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  purchase_price DECIMAL,
  UNIQUE(user_id, game_id)
);

/**
 * STEP 4: Create Wishlist Table
 * Tracks games in users' wishlists
 */
CREATE TABLE wishlists (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id BIGINT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, game_id)
);

/**
 * STEP 5: Create Reviews Table
 * Stores user reviews and ratings for games
 */
CREATE TABLE reviews (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id BIGINT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, game_id)
);

/**
 * STEP 6: Create Cart Items Table (optional)
 * For server-side cart management
 */
CREATE TABLE cart_items (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id BIGINT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, game_id)
);

/**
 * STEP 7: Create Orders Table
 * Tracks purchase orders/transactions
 */
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount DECIMAL NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, completed, failed, refunded
  payment_method TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP WITH TIME ZONE
);

/**
 * STEP 8: Create Order Items Table
 * Individual items in each order
 */
CREATE TABLE order_items (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  game_id BIGINT NOT NULL REFERENCES games(id),
  price_paid DECIMAL NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

/**
 * STEP 9: Enable RLS (Row Level Security)
 * This ensures users can only access their own data
 */

-- Enable RLS on library_items
ALTER TABLE library_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own library"
  ON library_items FOR SELECT
  USING (auth.uid() = user_id);

-- SECURITY NOTE: this demo has no real payments, so any signed-in user can add any game
-- to their own library from the browser. For a real store, remove this policy and insert
-- library rows only from trusted server-side code after a payment is verified.
CREATE POLICY "Users can add to their own library"
  ON library_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from their own library"
  ON library_items FOR DELETE
  USING (auth.uid() = user_id);

-- Enable RLS on wishlists
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own wishlist"
  ON wishlists FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to their own wishlist"
  ON wishlists FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from their own wishlist"
  ON wishlists FOR DELETE
  USING (auth.uid() = user_id);

-- Enable RLS on reviews
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create their own reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reviews"
  ON reviews FOR DELETE
  USING (auth.uid() = user_id);

-- Enable RLS on cart_items
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own cart"
  ON cart_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to their own cart"
  ON cart_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete from their own cart"
  ON cart_items FOR DELETE
  USING (auth.uid() = user_id);

-- Enable RLS on orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

-- Enable RLS on order_items.
-- Without this, anyone holding the public anon key could read or change every order item.
-- Rows are visible only through orders the user owns. There are no client-side write
-- policies: orders and order items must be created by trusted server-side code.
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own order items"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

-- Enable RLS on games (public read access)
ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view public games"
  ON games FOR SELECT
  USING (true);

/**
 * STEP 10: Create Indexes for Performance
 */
CREATE INDEX idx_games_genre ON games USING GIN (genre);
CREATE INDEX idx_games_release_date ON games (release_date DESC);
CREATE INDEX idx_library_user ON library_items (user_id);
CREATE INDEX idx_library_game ON library_items (game_id);
CREATE INDEX idx_wishlist_user ON wishlists (user_id);
CREATE INDEX idx_reviews_game ON reviews (game_id);
CREATE INDEX idx_reviews_user ON reviews (user_id);
CREATE INDEX idx_cart_user ON cart_items (user_id);
CREATE INDEX idx_orders_user ON orders (user_id);

/**
 * STEP 11: Insert Real Games Data
 * Replace with actual game data or import from gameData.js
 */
INSERT INTO games (title, description, long_description, price, original_price, discount, image, background, rating, rating_count, genre, developer, publisher, release_date, tags, min_requirements) VALUES
(
  'Baldur''s Gate 3',
  'A masterpiece of storytelling. Baldur''s Gate 3 is the pinnacle of immersive RPGs where every choice matters.',
  'A masterpiece of storytelling. Baldur''s Gate 3 is the pinnacle of immersive RPGs where every choice matters. Explore the Forgotten Realms, command a party of adventurers, and rewrite destiny itself.',
  59.99,
  59.99,
  0,
  'https://images.akamai.steamstatic.com/steam/apps/1238140/header.jpg?t=1728912113',
  'https://images.akamai.steamstatic.com/steam/apps/1238140/page_bg_generated_v6b.jpg',
  4.9,
  25430,
  ARRAY['RPG', 'Fantasy', 'Party-Based'],
  'Larian Studios',
  'Larian Studios',
  '2023-08-03',
  ARRAY['Story Rich', 'Party-Based', 'CRPG', 'Fantasy', 'Choice Matters'],
  jsonb_build_object(
    'os', 'Windows 10 64-bit',
    'cpu', 'Intel i5-5500',
    'ram', '150GB SSD',
    'gpu', 'GTX 1070'
  )
);

/**
 * SETUP INSTRUCTIONS:
 * 
 * 1. Go to https://supabase.com and create an account
 * 2. Create a new project
 * 3. Go to the SQL Editor
 * 4. Copy/paste the SQL above into the editor
 * 5. Execute each statement
 * 6. Get your project URL and Anon Key from Settings > API
 * 7. Add to your .env.local file:
 *    VITE_SUPABASE_URL=your_project_url
 *    VITE_SUPABASE_ANON_KEY=your_anon_key
 * 8. Run: npm install
 * 9. Run: npm run dev
 */
