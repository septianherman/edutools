
-- Create vouchers with default data
INSERT OR IGNORE INTO vouchers (code, type, discount_percentage, plan_type, is_active, usage_limit, expires_at, created_at) VALUES 
('WELCOME2024', 'subscription', 0, 'monthly', 1, 100, '2025-12-31 23:59:59', datetime('now')),
('PREMIUM50', 'subscription', 0, 'yearly', 1, 50, '2025-06-30 23:59:59', datetime('now')),
('TRIAL3MONTH', 'subscription', 0, 'quarterly', 1, 200, '2025-03-31 23:59:59', datetime('now'));

-- Create default subscription plans
INSERT OR IGNORE INTO subscription_plans (name, description, plan_type, duration_months, price, currency, features, is_active, is_featured, sort_order, created_at, updated_at) VALUES 
('Paket Bulanan', 'Akses penuh ke semua fitur EduTools Pro selama 1 bulan', 'monthly', 1, 49000, 'IDR', '["Unlimited Randomizer", "Quiz Creator & Host", "Advanced Question Analysis", "Assessment & Evaluation", "Export & Download Results", "Priority Support"]', 1, 0, 1, datetime('now'), datetime('now')),
('Paket Triwulan', 'Akses penuh ke semua fitur EduTools Pro selama 3 bulan (Hemat 15%)', 'quarterly', 3, 125000, 'IDR', '["Unlimited Randomizer", "Quiz Creator & Host", "Advanced Question Analysis", "Assessment & Evaluation", "Export & Download Results", "Priority Support", "Save 15% vs Monthly"]', 1, 1, 2, datetime('now'), datetime('now')),
('Paket Tahunan', 'Akses penuh ke semua fitur EduTools Pro selama 12 bulan (Hemat 30%)', 'yearly', 12, 410000, 'IDR', '["Unlimited Randomizer", "Quiz Creator & Host", "Advanced Question Analysis", "Assessment & Evaluation", "Export & Download Results", "Priority Support", "Save 30% vs Monthly", "Bonus Extended Features"]', 1, 0, 3, datetime('now'), datetime('now'));
