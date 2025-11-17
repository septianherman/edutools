-- Ensure subscription_plans table has all required columns with proper defaults
UPDATE subscription_plans SET 
  currency = 'IDR' 
WHERE currency IS NULL OR currency = '';

UPDATE subscription_plans SET 
  plan_type = 'standard' 
WHERE plan_type IS NULL OR plan_type = '';

UPDATE subscription_plans SET 
  sort_order = 0 
WHERE sort_order IS NULL;