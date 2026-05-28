-- Seed system categories for a given user
-- Usage: replace <USER_ID> with the actual user UUID after first login

INSERT INTO public.categories (user_id, name, color, is_system) VALUES
  ('<USER_ID>', 'Food & Dining',   '#ef4444', true),
  ('<USER_ID>', 'Groceries',       '#f97316', true),
  ('<USER_ID>', 'Transportation',  '#eab308', true),
  ('<USER_ID>', 'Gas',             '#84cc16', true),
  ('<USER_ID>', 'Entertainment',   '#22c55e', true),
  ('<USER_ID>', 'Subscriptions',   '#06b6d4', true),
  ('<USER_ID>', 'Shopping',        '#3b82f6', true),
  ('<USER_ID>', 'Health & Fitness','#8b5cf6', true),
  ('<USER_ID>', 'Travel',          '#ec4899', true),
  ('<USER_ID>', 'Utilities',       '#64748b', true),
  ('<USER_ID>', 'Education',       '#0ea5e9', true),
  ('<USER_ID>', 'Personal Care',   '#f43f5e', true),
  ('<USER_ID>', 'Home',            '#a3a3a3', true),
  ('<USER_ID>', 'Investments',     '#1d4ed8', true),
  ('<USER_ID>', 'Other',           '#525252', true)
ON CONFLICT (user_id, name) DO NOTHING;
