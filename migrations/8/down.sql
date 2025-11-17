
-- Remove default data
DELETE FROM vouchers WHERE code IN ('WELCOME2024', 'PREMIUM50', 'TRIAL3MONTH');
DELETE FROM subscription_plans WHERE name IN ('Paket Bulanan', 'Paket Triwulan', 'Paket Tahunan');
