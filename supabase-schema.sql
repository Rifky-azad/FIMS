-- ============================================================
-- FIMS — Fuel Inventory Management System
-- Run this entire script in: Supabase Dashboard → SQL Editor
-- ============================================================

-- STEP 1: storages (12 rows — 4 cities × 3 fuel types)
CREATE TABLE storages (
  id          SERIAL PRIMARY KEY,
  city        TEXT NOT NULL CHECK (city IN ('Kabul', 'Hairaton', 'Aqina', 'Herat')),
  fuel_type   TEXT NOT NULL CHECK (fuel_type IN ('Petrol', 'Diesel', 'LPG')),
  name        TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (city, fuel_type)
);

INSERT INTO storages (city, fuel_type, name) VALUES
  ('Kabul',    'Petrol', 'Kabul Petrol'),
  ('Kabul',    'Diesel', 'Kabul Diesel'),
  ('Kabul',    'LPG',    'Kabul LPG'),
  ('Hairaton', 'Petrol', 'Hairaton Petrol'),
  ('Hairaton', 'Diesel', 'Hairaton Diesel'),
  ('Hairaton', 'LPG',    'Hairaton LPG'),
  ('Aqina',    'Petrol', 'Aqina Petrol'),
  ('Aqina',    'Diesel', 'Aqina Diesel'),
  ('Aqina',    'LPG',    'Aqina LPG'),
  ('Herat',    'Petrol', 'Herat Petrol'),
  ('Herat',    'Diesel', 'Herat Diesel'),
  ('Herat',    'LPG',    'Herat LPG');

-- STEP 2: customers
CREATE TABLE customers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  contact     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 3: transactions
-- balance is a generated column: opening_stock + upload_qty - order_qty
CREATE TABLE transactions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date          DATE NOT NULL,
  storage_id    INTEGER NOT NULL REFERENCES storages(id) ON DELETE RESTRICT,
  customer_id   UUID REFERENCES customers(id) ON DELETE SET NULL,
  fuel_type     TEXT NOT NULL CHECK (fuel_type IN ('Petrol', 'Diesel', 'LPG')),
  opening_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
  order_qty     NUMERIC(12, 2) NOT NULL DEFAULT 0,
  upload_qty    NUMERIC(12, 2) NOT NULL DEFAULT 0,
  balance       NUMERIC(12, 2) GENERATED ALWAYS AS
                  (opening_stock + upload_qty - order_qty) STORED,
  notes         TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- STEP 4: Indexes
CREATE INDEX idx_transactions_date        ON transactions(date DESC);
CREATE INDEX idx_transactions_storage_id  ON transactions(storage_id);
CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_fuel_type   ON transactions(fuel_type);

-- STEP 5: Row Level Security (open policies — add auth later if needed)
ALTER TABLE storages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers     ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_all_storages"     ON storages     FOR ALL USING (true);
CREATE POLICY "allow_all_customers"    ON customers    FOR ALL USING (true);
CREATE POLICY "allow_all_transactions" ON transactions FOR ALL USING (true);
