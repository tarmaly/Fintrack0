import type { Transaction, Category, Merchant, RecurringPayment, ReviewQueueItem } from './domain'

// POST /api/upload
export interface UploadRequest {
  input: string // base64 image or raw text
  input_type: 'image' | 'text'
}
export interface UploadResponse {
  upload_id: string
  status: 'processing' | 'success' | 'review_needed' | 'error'
  transaction_id: string | null
  review_queue_id: string | null
}

// GET /api/transactions
export interface TransactionsQuery {
  start_date?: string
  end_date?: string
  category_id?: string
  merchant_search?: string
  min_amount?: number
  max_amount?: number
  limit?: number
  offset?: number
}
export interface TransactionsResponse {
  transactions: Transaction[]
  total_count: number
  page: number
}

// PATCH /api/transactions/:id
export interface UpdateTransactionRequest {
  merchant?: string
  amount?: number
  category_id?: string
  date?: string
  time?: string
  reviewed?: boolean
}

// DELETE /api/transactions/:id
export interface ArchiveTransactionResponse {
  id: string
  archived_at: string
}

// GET /api/categories
export interface CategoriesResponse {
  categories: Category[]
}

// GET /api/merchants
export interface MerchantsResponse {
  merchants: Merchant[]
}

// GET /api/recurring
export interface RecurringResponse {
  recurring: RecurringPayment[]
}

// GET /api/summary
export interface SummaryResponse {
  summary: string
  total_spent: number // cents
  by_category: Record<string, number> // cents
  transactions_count: number
}

// POST /api/webhook/n8n
export interface WebhookRequest {
  input: string
  input_type: 'image' | 'text'
  source: string
}

// Review queue
export interface ReviewQueueResponse {
  items: ReviewQueueItem[]
  pending_count: number
}
