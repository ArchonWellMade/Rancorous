-- Rancorous schema for Supabase (PostgreSQL)
-- Paste this into Supabase Dashboard → SQL Editor → Run

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  email         VARCHAR(100) NOT NULL UNIQUE,
  password      VARCHAR(255) NOT NULL,
  fullname      VARCHAR(100),
  phone         VARCHAR(20),
  address       TEXT,
  avatar        VARCHAR(255),
  profile_pic   VARCHAR(255) DEFAULT 'default-profile.jpg',
  remember_token VARCHAR(255),
  token_expiry  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- PRODUCTS
CREATE TABLE IF NOT EXISTS products (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  description    TEXT,
  category       VARCHAR(100) NOT NULL,
  price          NUMERIC(10,2) NOT NULL,
  original_price NUMERIC(10,2),
  image          VARCHAR(255) NOT NULL,
  badge          VARCHAR(50),
  stock          INTEGER DEFAULT 0,
  visible        BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS products_category_idx ON products(category);
CREATE INDEX IF NOT EXISTS products_visible_idx ON products(visible);

-- PRODUCT IMAGES
CREATE TABLE IF NOT EXISTS product_images (
  id            SERIAL PRIMARY KEY,
  product_id    INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_path    VARCHAR(255) NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CART (unique per user/product so upsert works)
CREATE TABLE IF NOT EXISTS cart (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL DEFAULT 1,
  added_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

-- WISHLIST
CREATE TABLE IF NOT EXISTS wishlist (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

-- ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id                  SERIAL PRIMARY KEY,
  user_id             INTEGER NOT NULL,
  order_date          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total_amount        NUMERIC(10,2) NOT NULL,
  customer_info       TEXT,
  status              VARCHAR(20) NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending','processing','shipped','delivered','cancelled')),
  stripe_session_id   VARCHAR(255),
  tracking_number     VARCHAR(100),
  carrier             VARCHAR(50),
  estimated_delivery  DATE,
  item_count          INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id         SERIAL PRIMARY KEY,
  order_id   INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity   INTEGER NOT NULL,
  price      NUMERIC(10,2) NOT NULL
);

-- BLOG POSTS
CREATE TABLE IF NOT EXISTS blog_posts (
  id         SERIAL PRIMARY KEY,
  title      VARCHAR(255) NOT NULL,
  content    TEXT NOT NULL,
  author     VARCHAR(100) NOT NULL,
  image      VARCHAR(255),
  excerpt    VARCHAR(255),
  category   VARCHAR(50),
  user_id    INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CONTACTS
CREATE TABLE IF NOT EXISTS contacts (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(100) NOT NULL,
  phone      VARCHAR(20),
  subject    VARCHAR(100) NOT NULL,
  message    TEXT NOT NULL,
  consent    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed a few sample products so the site shows something immediately
INSERT INTO products (name, description, category, price, original_price, image, badge, stock) VALUES
  ('Himalayan Shilajit Resin', 'Pure ionic shilajit, hand-harvested from the high Himalayas. 50g luxury jar.', 'Shilajit', 4500, 5500, 'shilajit_desktop.jpg', 'BESTSELLER', 25),
  ('Mad Honey 250g', 'Wild rhododendron honey from cliff hives. Ritual-grade purity.', 'Honey', 3200, NULL, 'uploads/products/honey.jpg', 'NEW', 12),
  ('Yarsagumba Premium', 'Cordyceps sinensis sourced ethically from Dolpa region.', 'Herbs', 12000, NULL, 'uploads/products/yarsa.jpg', 'RARE', 5),
  ('Copper Water Bottle', 'Hand-hammered copper vessel for Ayurvedic morning ritual.', 'Tools', 1800, 2200, 'uploads/products/copper.jpg', NULL, 40)
ON CONFLICT DO NOTHING;
