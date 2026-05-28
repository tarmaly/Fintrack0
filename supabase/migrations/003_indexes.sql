-- Performance indexes per spec

CREATE INDEX idx_transactions_user_date ON public.transactions(user_id, date DESC);
CREATE INDEX idx_transactions_merchant ON public.transactions(merchant_id);
CREATE INDEX idx_transactions_category ON public.transactions(category_id);
CREATE INDEX idx_transactions_archived ON public.transactions(archived_at) WHERE archived_at IS NULL;

CREATE INDEX idx_upload_history_user_created ON public.upload_history(user_id, created_at DESC);

CREATE INDEX idx_recurring_user_active ON public.recurring_payments(user_id, is_active);

CREATE INDEX idx_review_queue_user_status ON public.review_queue(user_id, status);
