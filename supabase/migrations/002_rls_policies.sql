-- RLS: enable on all tables and create user-scoped policies

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.merchants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upload_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recurring_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_queue ENABLE ROW LEVEL SECURITY;

-- users
CREATE POLICY "users_select_own" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON public.users FOR UPDATE USING (auth.uid() = id);

-- categories
CREATE POLICY "categories_select_own" ON public.categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "categories_insert_own" ON public.categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "categories_update_own" ON public.categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "categories_delete_own" ON public.categories FOR DELETE USING (auth.uid() = user_id);

-- merchants
CREATE POLICY "merchants_select_own" ON public.merchants FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "merchants_insert_own" ON public.merchants FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "merchants_update_own" ON public.merchants FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "merchants_delete_own" ON public.merchants FOR DELETE USING (auth.uid() = user_id);

-- transactions
CREATE POLICY "transactions_select_own" ON public.transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "transactions_insert_own" ON public.transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "transactions_update_own" ON public.transactions FOR UPDATE USING (auth.uid() = user_id);

-- upload_history
CREATE POLICY "uploads_select_own" ON public.upload_history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "uploads_insert_own" ON public.upload_history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "uploads_update_own" ON public.upload_history FOR UPDATE USING (auth.uid() = user_id);

-- recurring_payments
CREATE POLICY "recurring_select_own" ON public.recurring_payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recurring_insert_own" ON public.recurring_payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recurring_update_own" ON public.recurring_payments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recurring_delete_own" ON public.recurring_payments FOR DELETE USING (auth.uid() = user_id);

-- review_queue
CREATE POLICY "review_select_own" ON public.review_queue FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "review_insert_own" ON public.review_queue FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "review_update_own" ON public.review_queue FOR UPDATE USING (auth.uid() = user_id);
