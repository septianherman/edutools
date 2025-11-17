
-- Create some default vouchers for testing
INSERT INTO vouchers (code, type, discount_percentage, plan_type, is_active, usage_limit, expires_at, created_at)
VALUES 
  ('WELCOME2024', 'percentage', 100, 'monthly', 1, 100, datetime('now', '+30 days'), datetime('now')),
  ('PREMIUM50', 'percentage', 50, 'yearly', 1, 50, datetime('now', '+60 days'), datetime('now')),
  ('TRIAL3MONTH', 'percentage', 100, 'quarterly', 1, 25, datetime('now', '+14 days'), datetime('now'));

-- Create some default subscription plans if they don't exist
INSERT OR IGNORE INTO subscription_plans (name, description, plan_type, duration_months, price, currency, features, is_active, is_featured, sort_order, created_at, updated_at)
VALUES 
  ('Paket Bulanan', 'Akses penuh selama 1 bulan', 'monthly', 1, 49000, 'IDR', '["Unlimited randomization tools", "Advanced question analysis", "Interactive quiz hosting", "Presentation assessments", "Export data capabilities", "Priority support"]', 1, 0, 1, datetime('now'), datetime('now')),
  ('Paket Triwulan', 'Hemat 15% dengan paket 3 bulan', 'quarterly', 3, 125000, 'IDR', '["Unlimited randomization tools", "Advanced question analysis", "Interactive quiz hosting", "Presentation assessments", "Export data capabilities", "Priority support", "Save 15% compared to monthly"]', 1, 1, 2, datetime('now'), datetime('now')),
  ('Paket Tahunan', 'Hemat 30% dengan paket 12 bulan', 'yearly', 12, 410000, 'IDR', '["Unlimited randomization tools", "Advanced question analysis", "Interactive quiz hosting", "Presentation assessments", "Export data capabilities", "Priority support", "Save 30% compared to monthly", "Bonus features access"]', 1, 0, 3, datetime('now'), datetime('now'));
