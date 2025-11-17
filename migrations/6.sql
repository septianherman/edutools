
CREATE TABLE subscription_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  plan_type TEXT NOT NULL,
  duration_months INTEGER NOT NULL,
  price REAL NOT NULL,
  currency TEXT DEFAULT 'IDR',
  features TEXT,
  is_active BOOLEAN DEFAULT 1,
  is_featured BOOLEAN DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO subscription_plans (name, description, plan_type, duration_months, price, features, is_active, is_featured, sort_order) VALUES
('Paket Bulanan', 'Akses penuh selama 1 bulan', 'monthly', 1, 49000, '["Unlimited randomization tools", "Advanced question analysis", "Interactive quiz hosting", "Assessment features", "Export capabilities"]', 1, 0, 1),
('Paket Triwulan', 'Akses penuh selama 3 bulan dengan diskon 15%', 'quarterly', 3, 125000, '["Unlimited randomization tools", "Advanced question analysis", "Interactive quiz hosting", "Assessment features", "Export capabilities", "Priority support"]', 1, 1, 2),
('Paket Tahunan', 'Akses penuh selama 1 tahun dengan diskon 30%', 'yearly', 12, 410000, '["Unlimited randomization tools", "Advanced question analysis", "Interactive quiz hosting", "Assessment features", "Export capabilities", "Priority support", "Advanced analytics"]', 1, 0, 3);
